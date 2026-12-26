/* Supabase Auth + private Storage + row-level progress. No admin credentials in this file. */
(() => {
  'use strict';
  const cfg = window.BIONIKA_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const views = ['authLoading', 'authLogin', 'authSignup', 'authSignupSent', 'authChooseUsername', 'authForgot', 'authRecover', 'authError'];
  const authScreen = $('authScreen'), studyApp = $('studyApp');
  const message = $('authMessage');
  let client, started = false, booting = false, loggingOut = false, memberId = null, runningApp = null;
  let recovery = new URLSearchParams(location.search).get('mode') === 'recovery' ||
    new URLSearchParams(location.hash.slice(1)).get('type') === 'recovery';
  let confirming = new URLSearchParams(location.search).get('mode') === 'confirm';
  let pendingSignupEmail = '';
  const privateImages = new Map(), objectUrls = new Set();
  const pending = new Map();
  let savePromise = null, failedSave = false, membershipTimer = null;

  function show(view) {
    studyApp.hidden = true; authScreen.hidden = false;
    views.forEach(id => $(id).hidden = id !== view);
    message.hidden = true; message.textContent = '';
    message.classList.remove('error');
  }
  function say(text, error = false) {
    message.textContent = text; message.classList.toggle('error', error); message.hidden = !text;
  }
  function fail(text) {
    show('authError'); $('authErrorText').textContent = text;
  }
  function setBusy(id, busy) { $(id).disabled = busy; }
  function baseUrl() {
    const url = new URL('./', location.href); url.search = ''; url.hash = '';
    return url;
  }
  function resetUrl() {
    const url = baseUrl(); url.searchParams.set('mode','recovery');
    return url.href;
  }
  function confirmationUrl() {
    const url = baseUrl(); url.searchParams.set('mode','confirm');
    return url.href;
  }
  function cleanUsername(value) {
    return typeof value === 'string' ? value.trim().toLowerCase() : '';
  }
  function validUsername(value) {
    return /^[a-z0-9_][a-z0-9_.-]{2,31}$/.test(value);
  }
  function validConfig() {
    try {
      const u = new URL(cfg.supabaseUrl);
      const key = cfg.publishableKey;
      // New publishable keys only; deliberately refuse service_role / sb_secret keys.
      return u.protocol === 'https:' && /^[a-z0-9]+\.supabase\.co$/.test(u.hostname)
        && !u.port && (u.pathname === '/' || u.pathname === '')
        && !u.username && !u.password && !u.search && !u.hash &&
        typeof key === 'string' && key.startsWith('sb_publishable_') &&
        cfg.bucket === 'study-materials' && cfg.loginFunction === 'username-login';
    } catch { return false; }
  }
  function clearImages() {
    for (const url of objectUrls) URL.revokeObjectURL(url);
    objectUrls.clear(); privateImages.clear();
  }
  function lockApp() {
    started = false;
    clearInterval(membershipTimer); membershipTimer = null;
    runningApp?.stop(); runningApp = null;
    if ($('sourceDialog').open) $('sourceDialog').close();
    $('dialogBody').replaceChildren(); $('main').replaceChildren(); $('topicList').replaceChildren();
    $('subjects').replaceChildren();
    studyApp.hidden = true;
    clearImages();
  }
  function syncStatus(text, error = false) {
    $('syncStatus').textContent = text; $('syncStatus').classList.toggle('error', error);
    $('retrySync').hidden = !error;
  }
  function enqueueProgress(id, state) {
    if (!memberId || !/^[ek](10|[1-9])$/.test(id)) return;
    pending.set(id, {
      user_id: memberId, topic_id: id, status: state.status, best: state.best,
      attempts: state.attempts, review: Array.isArray(state.review) ? state.review : []
    });
    syncStatus('Mentés…'); failedSave = false;
    void flushProgress();
  }
  function flushProgress() {
    if (savePromise) return savePromise;
    savePromise = (async () => {
      while (memberId && pending.size) {
        const [id, row] = pending.entries().next().value;
        try {
          const { error } = await client.from('study_progress').upsert(row, { onConflict:'user_id,topic_id' });
          if (error) throw error;
          if (pending.get(id) === row) pending.delete(id);
        } catch {
          failedSave = true;
          syncStatus('Mentés sikertelen', true);
          return false;
        }
      }
      failedSave = false; syncStatus('Haladás mentve');
      return true;
    })().finally(() => { savePromise = null; });
    return savePromise;
  }
  $('retrySync').onclick = () => { if (pending.size) { syncStatus('Mentés…'); void flushProgress(); } };
  window.addEventListener('beforeunload', e => {
    if (pending.size && !loggingOut) { e.preventDefault(); e.returnValue = ''; }
  });
  async function getPrivateImage(path) {
    // All images are fetched with the current user's JWT, so Storage checks RLS.
    // No signed/public image URL is placed into the page.
    if (!/^notes\/(?:eh|kh|e|k|o)\d+\.webp$/.test(path) || !started || !memberId) throw Error('Image denied');
    if (!privateImages.has(path)) {
      const p = (async () => {
        const { data, error } = await client.storage.from(cfg.bucket).download(path);
        if (error || !data || !started || !memberId) throw Error('Image denied');
        const url = URL.createObjectURL(data); objectUrls.add(url);
        return url;
      })().catch(err => { privateImages.delete(path); throw err; });
      privateImages.set(path, p);
    }
    return privateImages.get(path);
  }
  function hydrateImages(host) {
    host.querySelectorAll('img[data-private-path]').forEach(img => {
      const path = img.dataset.privatePath;
      getPrivateImage(path).then(url => {
        if (img.isConnected && started) img.src = url;
      }).catch(() => {
        if (img.isConnected) {
          img.classList.add('private-image-error');
          img.alt = 'A jegyzetoldal nem tölthető be. Ellenőrizd a tárhelyet és a hozzáférést.';
        }
      });
    });
  }
  async function checkMembership() {
    if (!started || !memberId || loggingOut) return;
    const { data, error } = await client.from('study_members').select('user_id,username')
      .eq('user_id',memberId).maybeSingle();
    // A disconnected network is not an entitlement change; Storage still enforces access
    // on every fresh download. A successful empty result means the account was revoked.
    if (!error && !data) {
      lockApp(); memberId = null;
      await client.auth.signOut({scope:'local'}).catch(() => {});
      location.replace(baseUrl().href);
    }
  }
  async function signOut() {
    if (loggingOut) return;
    if (pending.size) {
      const ok = await flushProgress();
      if (!ok && !window.confirm('Nem sikerült minden haladást elmenteni. Ennek ellenére kijelentkezel?')) return;
    }
    loggingOut = true; lockApp(); pending.clear(); memberId = null;
    try { await client?.auth.signOut({scope:'local'}); } catch { /* clear local session below */ }
    // This application uses its own explicit session-storage key, not another app's key.
    try { sessionStorage.removeItem('bionika-auth-session-v1'); } catch {}
    location.replace(baseUrl().href);
  }
  async function openWithSession(session, requestedUsername = null) {
    if (loggingOut || booting || started) return;
    if (!session) {
      show('authLogin');
      if (recovery) say('A visszaállító hivatkozás lejárt vagy érvénytelen. Kérj újat.', true);
      else if (confirming) say('Jelentkezz be az e-mail-címeddel és jelszavaddal. Ha a hivatkozás lejárt, kérj új megerősítő e-mailt.');
      confirming = false; recovery = false; history.replaceState(null, '', baseUrl().href);
      return;
    }
    if (recovery) { show('authRecover'); return; }
    booting = true; show('authLoading');
    try {
      // getUser() verifies the access token with Supabase Auth, rather than trusting client metadata.
      const user = await client.auth.getUser();
      if (user.error || !user.data.user) throw Error('AUTH');
      const uid = user.data.user.id;
      let member = await client.from('study_members').select('user_id,username').eq('user_id', uid).maybeSingle();
      if (member.error) throw Error('MEMBER_CHECK');
      if (!member.data) {
        const proposed = cleanUsername(requestedUsername ?? user.data.user.user_metadata?.study_username);
        const provision = await client.rpc('study_register_member', {p_username:proposed});
        if (provision.error) throw Error('REGISTRATION');
        if (provision.data === 'username_taken' || provision.data === 'invalid_username') {
          show('authChooseUsername');
          $('chooseUsername').value = proposed;
          if (provision.data === 'username_taken') say('Ez a felhasználónév már foglalt. Válassz másikat.',true);
          else if (proposed) say('A felhasználónév nem megfelelő. Válassz másikat.',true);
          return;
        }
        if (provision.data !== 'created' && provision.data !== 'already_member') {
          memberId = null;
          await client.auth.signOut({scope:'local'});
          show('authLogin'); say(provision.data === 'unverified'
            ? 'A tanulófiókhoz megerősített e-mail-cím szükséges.'
            : 'Ehhez a fiókhoz nincs hozzáférés.', true); return;
        }
        member = await client.from('study_members').select('user_id,username').eq('user_id',uid).maybeSingle();
        if (member.error || !member.data) throw Error('MEMBER_CHECK');
      }
      if (confirming) {
        confirming = false;
        history.replaceState(null,'',baseUrl().href);
      }
      const [material, progress] = await Promise.all([
        client.storage.from(cfg.bucket).download('study-data.json'),
        client.from('study_progress').select('topic_id,status,best,attempts,review').eq('user_id',uid)
      ]);
      if (material.error || !material.data) throw Error('MATERIAL');
      if (progress.error) throw Error('PROGRESS');
      const payload = JSON.parse(await material.data.text());
      if (payload.version !== 1 || !Array.isArray(payload.topics) || payload.topics.length !== 20 ||
          !Array.isArray(payload.official?.e) || payload.official.e.length !== 10 ||
          !Array.isArray(payload.official?.k) || payload.official.k.length !== 10 ||
          payload.topics.some(t => !/^[ek](10|[1-9])$/.test(t.id) || !Array.isArray(t.sections) || !Array.isArray(t.quiz))) {
        throw Error('FORMAT');
      }
      const state = {};
      for (const row of progress.data || []) {
        state[row.topic_id] = {status:row.status, best:row.best, attempts:row.attempts, review:row.review || []};
      }
      memberId = uid; started = true;
      $('logoutButton').title = 'Kijelentkezés ('+member.data.username+')';
      authScreen.hidden = true; studyApp.hidden = false;
      runningApp = window.startStudyApp({
        topics:payload.topics, official:payload.official, userId:uid, initialProgress:state,
        saveTopicProgress:enqueueProgress, hydrateImages
      });
      syncStatus('Haladás mentve');
      membershipTimer = setInterval(() => { void checkMembership().catch(() => {}); }, 60000);
    } catch(err) {
      lockApp(); memberId = null;
      const explanations = {
        AUTH:'Nem sikerült ellenőrizni a bejelentkezést. Lépj be újra.',
        MEMBER_CHECK:'Nem sikerült ellenőrizni a felhasználói jogosultságot.',
        REGISTRATION:'A tanulói profil létrehozása sikertelen. Ellenőrizd, hogy az önregisztrációs SQL-frissítés telepítve van-e, majd próbáld újra.',
        MATERIAL:'A privát tananyag nem érhető el. Ellenőrizd a study-materials bucketet, az RLS-t és a fájlokat.',
        PROGRESS:'Nem sikerült elérni a haladás tábláját.',
        FORMAT:'A tananyagfájl nem a megfelelő formátumú.'
      };
      fail(explanations[err.message] || 'Váratlan hiba történt a tanulóstúdió betöltésekor.');
    } finally { booting = false; }
  }
  async function signIn(identifier,password) {
    if (identifier.includes('@')) {
      const { data,error } = await client.auth.signInWithPassword({email:identifier,password});
      if (error || !data.session) throw Error('LOGIN');
      return data.session;
    }
    if (!/^[a-z0-9_][a-z0-9_.-]{2,31}$/.test(identifier.toLowerCase())) throw Error('LOGIN');
    const res = await fetch(cfg.supabaseUrl.replace(/\/$/,'')+'/functions/v1/'+cfg.loginFunction,{
      method:'POST', headers:{'Content-Type':'application/json','apikey':cfg.publishableKey},
      body:JSON.stringify({username:identifier.toLowerCase(),password}), cache:'no-store', credentials:'omit'
    });
    if (res.status===429) throw Error('RATE');
    if (!res.ok) throw Error('LOGIN');
    const body = await res.json();
    if (typeof body.access_token !== 'string' || typeof body.refresh_token !== 'string') throw Error('LOGIN');
    const {data,error} = await client.auth.setSession({access_token:body.access_token,refresh_token:body.refresh_token});
    if (error || !data.session) throw Error('LOGIN');
    return data.session;
  }
  $('loginForm').onsubmit = async ev => {
    ev.preventDefault(); if (!client) return; say(''); setBusy('loginButton',true);
    const identifier=$('loginIdentifier').value.trim(), password=$('loginPassword').value;
    try {
      const session = await signIn(identifier,password);
      $('loginPassword').value='';
      await openWithSession(session);
    } catch(err) {
      show('authLogin');
      say(err.message==='RATE'?'Túl sok próbálkozás. Várj néhány percet.':'Hibás belépési adatok, vagy a fiók nem hozzáférhető.',true);
    } finally { $('loginPassword').value=''; setBusy('loginButton',false); }
  };
  $('openSignup').onclick = () => show('authSignup');
  $('signupBack').onclick = () => show('authLogin');
  $('confirmationBack').onclick = () => show('authLogin');
  $('signupForm').onsubmit = async ev => {
    ev.preventDefault(); if (!client || $('signupSubmit').disabled) return;
    const alias = cleanUsername($('signupUsername').value);
    const email = $('signupEmail').value.trim();
    const password = $('signupPassword').value;
    if (!validUsername(alias)) { say('Adj meg 3–32 karakteres felhasználónevet a megengedett karakterekkel.',true); return; }
    if (password.length < 12 || new TextEncoder().encode(password).length > 72) {
      say('A jelszó legalább 12 karakteres és legfeljebb 72 bájtos legyen.',true); return;
    }
    if (password !== $('signupPasswordConfirm').value) { say('A két jelszó nem egyezik.',true); return; }
    setBusy('signupSubmit',true); say('');
    try {
      const {data,error} = await client.auth.signUp({
        email,password,options:{data:{study_username:alias},emailRedirectTo:confirmationUrl()}
      });
      if (error) {
        if (error.status === 429) { say('Túl sok kérés. Várj egy kicsit, majd próbáld újra.',true); return; }
        if (error.code === 'weak_password') { say('A jelszó nem felel meg a biztonsági követelményeknek.',true); return; }
        throw Error('SIGNUP');
      }
      // Confirm email must remain enabled in Supabase Auth; do not silently admit
      // an account that received an immediate session instead of an email challenge.
      if (data?.session) {
        await client.auth.signOut({scope:'local'});
        show('authLogin');
        say('A regisztráció beállítása hibás: az alkalmazás kezelőjének be kell kapcsolnia az e-mail-megerősítést.',true);
        return;
      }
      pendingSignupEmail = email;
      show('authSignupSent');
    } catch { say('A regisztráció nem indítható el. Ellenőrizd az adatokat, vagy próbáld később.',true); }
    finally {
      $('signupPassword').value=''; $('signupPasswordConfirm').value='';
      setBusy('signupSubmit',false);
    }
  };
  $('resendConfirmation').onclick = async () => {
    if (!client || !pendingSignupEmail || $('resendConfirmation').disabled) return;
    setBusy('resendConfirmation',true); say('');
    try {
      const {error} = await client.auth.resend({type:'signup',email:pendingSignupEmail,
        options:{emailRedirectTo:confirmationUrl()}});
      if (error?.status === 429) { say('Túl sok kérés. Várj, mielőtt újra kéred a levelet.',true); return; }
      if(error) throw error;
      say('Ha a fiók még nincs megerősítve és a levél elküldhető, új hivatkozást kapsz.');
    } catch { say('Most nem küldhető új levél. Próbáld később.',true); }
    finally { setBusy('resendConfirmation',false); }
  };
  $('chooseUsernameForm').onsubmit = async ev => {
    ev.preventDefault(); if (!client || $('chooseUsernameSubmit').disabled) return;
    const alias = cleanUsername($('chooseUsername').value);
    if (!validUsername(alias)) { say('A felhasználónév 3–32 karakteres legyen a megengedett karakterekkel.',true); return; }
    setBusy('chooseUsernameSubmit',true);
    try {
      const {data,error} = await client.auth.getSession();
      if (error) throw error;
      await openWithSession(data?.session || null,alias);
    } catch { say('Nem sikerült ellenőrizni a munkamenetet. Jelentkezz be újra.',true); }
    finally { setBusy('chooseUsernameSubmit',false); }
  };
  $('chooseUsernameCancel').onclick = signOut;
  $('forgotButton').onclick = () => show('authForgot');
  $('backLogin').onclick = () => show('authLogin');
  $('forgotForm').onsubmit = async e => {
    e.preventDefault(); if (!client) return;
    setBusy('forgotSubmit',true); say('');
    try {
      // Always show a generic response, regardless of account existence.
      await client.auth.resetPasswordForEmail($('recoveryEmail').value.trim(), {redirectTo:resetUrl()});
      say('Ha a fiókod létezik és az e-mail elküldhető, hamarosan visszaállító hivatkozást kapsz.');
    } catch { say('A kérés most nem küldhető el. Próbáld meg később.',true); }
    finally { setBusy('forgotSubmit',false); }
  };
  $('recoverForm').onsubmit = async e => {
    e.preventDefault(); if (!client) return;
    const p=$('newPassword').value;
    if(p.length<12 || p!==$('confirmPassword').value){say('A két jelszó nem egyezik, vagy túl rövid.',true);return;}
    setBusy('recoverSubmit',true);
    try {
      const {error}=await client.auth.updateUser({password:p});
      if(error) throw error;
      recovery = false;
      $('newPassword').value=''; $('confirmPassword').value='';
      await client.auth.signOut({scope:'local'});
      history.replaceState(null,'',baseUrl().href);
      show('authLogin'); say('A jelszavad frissült. Jelentkezz be az új jelszóval.');
    } catch{say('Nem sikerült a jelszó módosítása. Kérj új visszaállító linket, vagy ellenőrizd a jelszókövetelményeket.',true);}
    finally{setBusy('recoverSubmit',false);}
  };
  $('cancelRecovery').onclick = signOut;
  $('logoutButton').onclick = signOut;
  $('errorSignOut').onclick = signOut;
  $('tryAgain').onclick = async () => {
    if (!client) { location.reload(); return; }
    const {data} = await client.auth.getSession();
    await openWithSession(data?.session || null);
  };
  window.addEventListener('focus',()=>{void checkMembership().catch(()=>{});});
  window.addEventListener('online',()=>{if (failedSave && pending.size) void flushProgress();});

  async function init() {
    if (!validConfig()) { fail('A config.js fájlban állítsd be a Supabase projekt URL-jét és a nyilvános, sb_publishable_… kulcsot.'); return; }
    if (!window.supabase?.createClient) { fail('Nem sikerült betölteni a Supabase klienskönyvtárat. Ellenőrizd az internetkapcsolatot.'); return; }
    try {
      client=window.supabase.createClient(cfg.supabaseUrl,cfg.publishableKey,{
        auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'implicit',
          storage:window.sessionStorage,storageKey:'bionika-auth-session-v1'}
      });
      client.auth.onAuthStateChange((event,session) => {
        // Do not call SDK methods synchronously from this callback.
        if(event==='PASSWORD_RECOVERY') { recovery=true; setTimeout(()=>show('authRecover'),0); return; }
        if(event==='SIGNED_OUT' && started && !loggingOut) { lockApp(); location.replace(baseUrl().href); return; }
        // Explicit signIn() and getSession() handle normal boot.
      });
      const {data,error} = await client.auth.getSession();
      if (error) { show('authLogin'); say('A korábbi munkamenet lejárt. Jelentkezz be újra.',true); return; }
      await openWithSession(data?.session || null);
    } catch { fail('Nem sikerült kapcsolatot létesíteni a Supabase projekttel.'); }
  }
  void init();
})();
