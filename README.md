# Bionika Záróvizsga – teljes, bejelentkezéses tanulóalkalmazás

Elektrofiziológia + Orvosi képalkotás, PPKE ITK. A véglegesített tanulóapp: 20 tétel, 106 kiegészítő tananyagrész, 23 interaktív vizualizáció, 100 tesztkérdés és tanulókártya, 287 eredeti jegyzetoldal. Mind a 90 kézírásos oldal gépelt átirata elkészült, a forrásábrákkal és olvasmányos áttekintésekkel együtt. Az orvosi képalkotás a 2025/26/2 félévben vagy később felvett tárgy tételsorát követi.

**A két ZIP együtt alkotja a működő alkalmazást.** A kód kerülhet GitHubra; a privát anyagok külön archívumban vannak. A böngésző nem kapja meg őket, amíg a Supabase nem azonosítja és a szerveroldali hozzáférési szabályok nem engedélyezik a felhasználót.

## Frissítés korábbi telepítésről
Ha a korábbi Supabase-es tanulóapp már működik, **ne telepítsd újra az adatbázist**.

1. Mentsd le a jelenlegi kódot és a Supabase Storage `study-materials/study-data.json` objektumot.
2. A kódcsomagból a `docs/index.html`, `docs/app.js`, `docs/style.css`, `docs/additional-visuals.js` fájlokat másold a régi projekt `docs` mappájába. A saját `docs/config.js` és az auth fájlok maradjanak meg.
3. A teljes anyagcsomag `private-materials/study-data.json` fájlját (vagy a külön letöltött `study-data-final.json` fájlt `study-data.json`-ra átnevezve) töltsd fel a Supabase Storage privát `study-materials` bucket gyökerébe a régi helyére. A `notes` mappát ne módosítsd, ha már mind a 287 jegyzetkép ott van. Ha nincs felülírási lehetőség: a mentés után kizárólag a régi JSON objektumot töröld, és azonnal töltsd fel az újat azonos néven. Ezalatt átmenetileg nem tölthető be a tananyag.
4. Commitold a négy kódfájlt GitHubon, várd meg a Pages közzétételét, majd lépj ki és újra be, illetve frissítsd az oldalt Ctrl+F5-tel.
5. Ellenőrizd a „Teljes tétel” fület és a 90/90 oldalas lefedettséget. A haladás, a fiókok, a jelszavak és az SQL változatlanok: nem kell új migráció vagy Edge Function.

A kézírásos átirat a forrás sorrendjét és megfogalmazását követi, de a képletek és a tördelés normalizáltak; nem garantálható minden betű, jel és ábrafelirat hibátlan átírása. Az eredeti oldalak mindenütt megnyithatók. A saját szakmai pontosítások külön egységben jelennek meg. A modellek oktatási szemléltetések, nem klinikai eszközök.

Az alábbi teljes telepítési leírás **csak új telepítés esetén** szükséges.

## 1. Felépítés

- `docs/`: statikus webapp (HTML, CSS, JS), GitHub Pages-kompatibilis. Nincs szükség Streamlitre vagy futó Python szerverre.
- `supabase/migrations/20261224000000_study_auth.sql`: adatbázis, RLS jogosultságok, privát Storage bucket, belépési próbálkozások korlátozása.
- `supabase/functions/username-login/index.ts`: szerveroldali username → e-mail feloldás és Supabase Auth jelszóellenőrzés.
- `scripts/approve_user.sql`: felhasználó jóváhagyása és felhasználónév hozzárendelése.
- `scripts/upload_materials.py`: a 288 privát objektum feltöltése (Python 3, nincs külső függőség).
- `private-materials/`: **a másik ZIP-ben**, nem kötelező a kód mappájában tartani. Privát JSON és képek.

A webalkalmazás és a Supabase Auth, Database, Storage és Edge Functions kommunikál. A jelszavak kizárólag a Supabase Auth rendszerében vannak kezelve. Az e-mail a Supabase Auth felhasználó rekordjában, a felhasználónév a `study_members` táblában, egyéni tanulási haladás a `study_progress` táblában található. A fiók csak adminisztrátori jóváhagyással fér hozzá a tananyaghoz. Nincs nyilvános regisztráció.

## 2. Előkészületek

1. Bontsd ki a kódot egy új mappába. A privát anyag ZIP-jét külön mappába bontsd ki.
2. Hozz létre egy **új, külön** projektet itt: https://supabase.com/dashboard. Jegyezd fel a Project URL-t és Project Reference ID-t (a Project URL első tagja, pl. `abcdefghijklmnopqrst`).
3. Kell egy GitHub-fiók; a kód feltöltéséhez opcionálisan Git, az Edge Function telepítéséhez Node.js 20+ és npm (https://nodejs.org/), az automatizált anyagfeltöltéshez Python 3 (https://www.python.org/).

Új projektet használj: a más alkalmazásból meglévő, széles hozzáférést engedő Storage RLS szabályok gyengíthetik a védelmet. Meglévő projektbe telepítés előtt auditáld a szabályokat.

## 3. Supabase: adatbázis és tárhely

Supabase Dashboard → **SQL Editor → New query**. Nyisd meg az SQL fájlt a `supabase/migrations/` mappából, másold be teljes egészében, majd Run.

Ez létrehozza a `study_members`, `study_progress`, `study_login_limits` táblákat, a jogosultságokat és a `study-materials` nevű **privát** bucketet. Ellenőrizd:
- Table Editor: három tábla, RLS engedélyezve.
- Storage: a `study-materials` nem public; ne állítsd publicra.
- A Storage SELECT policy csak aktív jóváhagyott tagoknak enged olvasni. Nincs kliensoldali feltöltési vagy törlési jogosultság.

A Supabase Authentication beállításaiban a Sign In / Providers részen legyen engedélyezve az e-mailes bejelentkezés; kapcsold ki az **Allow new users to sign up** és **Allow anonymous sign-ins** opciókat, az e-mail-megerősítést tartsd bekapcsolva. A pontos felületi elnevezés a Dashboard verziójától függhet. Állíts be erős jelszókövetelményeket (legalább 12 karakter ajánlott).

## 4. Fiók létrehozása és felhasználónév

1. Authentication → Users → Add user / Create user.
2. Add meg a fiók saját, egyedi e-mail-címét és erős jelszavát. Csak saját vagy már ellenőrzött e-mailnél használd az automatikus megerősítést; másoknál intézd az e-mail tulajdonjogának ellenőrzését. Ne küldj közös jelszót vagy jelszólistát.
3. SQL Editorban futtasd a `scripts/approve_user.sql` fájlt, miután átírtad a `wanted_email` és `wanted_username` értékeit. A felhasználónév 3–32 karakter, kisbetű, szám, pont, kötőjel, aláhúzás; első karakter kisbetű/szám/aláhúzás. A fiók e-maillel és felhasználónévvel egyaránt beléphet.
4. Ismételd meg minden felhasználóval.

Kikapcsolás (SQL Editor, változtasd meg a nevet):

```sql
update public.study_members set enabled=false where username='anna';
```

A hozzáférés-visszavonás az új adatlekéréseket azonnal tiltja; a már letöltött vagy képernyőre került anyag nem törölhető távolról. Tartós fiókmegszüntetéshez a Supabase Auth Users felületen is törölheted a fiókot (ezzel a haladás is törlődik).

## 5. Kliens konfiguráció (GitHubra feltölthető)

Dashboard → Project Settings / API Keys. Másold ki a projekt URL-jét és az új **publishable** (sb_publishable_...) kulcsot. Nyisd meg a `docs/config.js` fájlt:

```js
window.BIONIKA_CONFIG = Object.freeze({
  supabaseUrl: "https://SAJAT_PROJECT_REF.supabase.co",
  publishableKey: "sb_publishable_SAJAT_KULCS",
  bucket: "study-materials",
  loginFunction: "username-login"
});
```

A publishable kulcs szándékosan nyilvános; az RLS és a felhasználói munkamenet védik az adatokat. **A secret kulcsot (sb_secret_...) és a legacy service_role kulcsot SOHA ne írd a config.js-be, HTML-be, Githubra, issue-ba, logba vagy chatbe.** A kód a nem megfelelő kulcsformátumot elutasítja.

## 6. Felhasználónév-bejelentkezés telepítése

Nyiss PowerShellt / Terminalt a kód gyökérmappájában (ahol a README és a supabase mappa van).

```powershell
npx supabase login
npx supabase link --project-ref SAJAT_PROJECT_REF
npx supabase secrets set STUDY_ALLOWED_ORIGINS="https://GITHUB_FELHASZNALONEV.github.io,http://localhost:8000,http://127.0.0.1:8000"
npx supabase functions deploy username-login --no-verify-jwt
```

A GitHub felhasználónevet kisbetűs domainként add meg, a repository ösvényét **ne** tedd az originbe. Ha saját domaint használsz, annak pontos HTTPS originjét állítsd be (pl. https://tanulo.pelda.hu). Több origin vesszővel elválasztva; ne adj meg csillagot. Ha később domaint változtatsz, állítsd át a secretet.

A Supabase a szerveroldali projektkulcsokat biztosítja az Edge Functionnek; nem kell őket kézzel beleírnod. A bejelentkezést azért fogadja előzetes JWT nélkül, mert még nincs felhasználói token. A függvény saját ellenőrzést végez, Supabase Auth ellenőrzi a jelszót, és csak jóváhagyott fióknak ad munkamenetet. A próbálkozásokra beépített limit és a Supabase Auth korlátai is vonatkoznak. Ez kis, meghívásos tanulócsoporthoz van méretezve; nyilvános, nagy forgalmú alkalmazásnál külön abuse-védelem és monitorozás szükséges.

## 7. A teljes privát anyag feltöltése

**Ne csomagold a privát anyagokat a GitHub-repositoryba, még privát repo esetén se!** A `docs/` alatt különösen ne legyenek.

Két lehetőség:

**A. Automatikus (ajánlott):** a kód gyökeréből futtasd:

```powershell
python scripts/upload_materials.py --materials "C:\Users\SAJAT_NEV\Downloads\bionika-anyag\private-materials"
```

Linux/macOS: `python3 scripts/upload_materials.py --materials "/teljes/utvonal/private-materials"`.

A script a saját Supabase projekt URL-jét és helyben, rejtett bevitellel a Supabase **secret** (sb_secret_...) kulcsot kéri. Ezt kizárólag a saját gépeden futtasd; a kulcsot kódba nem írja, a nyilvános repóban nem tárolja. Ha nincs ilyen kulcsod vagy a szolgáltatás elutasítja a feltöltést, használd a B módszert. A feltöltés idempotens (újrafuttatható). A képeket előbb, a tananyagot utoljára tölti fel. A script nem teszi publicra a bucketet.

**B. Dashboard (kulcs nélkül):** Storage → study-materials → hozz létre `notes` mappát → ebbe töltsd fel a private-materials/notes mappa összes 287 WebP fájlját. Ezután térj vissza a bucket gyökerébe és töltsd fel a `study-data.json` fájlt. Ne töltsd fel a teljes `private-materials` mappát egy közös alkönyvtárként. A pontos objektumútvonalak:

```text
study-materials/
  study-data.json
  notes/
    e1.webp
    eh1.webp
    k1.webp
    kh1.webp
    o1.webp
    ... további képek
```

## 8. GitHub és GitHub Pages

Hozz létre egy új repositoryt a GitHubon (pl. `bionika-zarovizsga`). A kód mappájában ellenőrizd, hogy nincs benne privát anyag (ZIP, PDF, notes, study-data.json vagy secret kulcs). A `.gitignore` kizárja a privát mappát és egyéb helyi fájlokat, de **ne hagyatkozz kizárólag rá**.

```powershell
git init
git add .
git status --short
git commit -m "Supabase protected study app"
git branch -M main
git remote add origin https://github.com/GITHUB_FELHASZNALONEV/bionika-zarovizsga.git
git push -u origin main
```

Ha GitHub böngészős feltöltést szeretnél, a kód archívumának **kibontott** tartalmát töltsd fel, ne a ZIP-eket. Új repository választása fontos, ha az előzőben esetleg már nyilvánosan szerepeltek jegyzetek: egyszerű törlés után is elérhetők lehetnek a Git-történetben.

Repository Settings → Pages → Build and deployment → Deploy from a branch → `main` + `/docs` → Save. Várj a build sikerére. URL például `https://GITHUB_FELHASZNALONEV.github.io/bionika-zarovizsga/`. Egyes fiókcsomagoknál a Pages nyilvános repohoz kötött; az oldal kódja lehet nyilvános, a Supabase adatai továbbra is privátak. A GitHub repo privát státusza önmagában nem hozzáférésvédelem a weboldalhoz.

## 9. Jelszó-visszaállítás

Supabase Authentication → URL Configuration:
- Site URL: a tényleges GitHub Pages URL-ed (vagy saját domained).
- Redirect URLs: pontosan a weboldal címe + `?mode=recovery`, pl. `https://GITHUB_FELHASZNALONEV.github.io/bionika-zarovizsga/?mode=recovery`. Helyi teszteléshez `http://localhost:8000/?mode=recovery` és `http://127.0.0.1:8000/?mode=recovery` is.
- Ellenőrizd az e-mail sablonokat és a megerősítő hivatkozást. A Supabase alapértelmezett levélküldésének címzett- és küldési korlátozásai vannak; több felhasználónál saját SMTP szolgáltatót célszerű konfigurálni.

Az app Elfelejtett jelszó gombja e-mail-címre küld visszaállító linket, és az új jelszó a Supabase Auth-ba kerül.

## 10. Helyi próba és biztonsági ellenőrzés

A kód gyökeréből:

```powershell
python -m http.server 8000 --directory docs
```

Nyisd meg a http://localhost:8000 címet. A böngésző közvetlenül a valódi Supabase projektet használja. Az internetkapcsolat szükséges (Supabase + rögzített verziójú JS SDK CDN). Ne a fájl dupla kattintásával indítsd.

Ellenőrzési lista:
- Inkognitóban csak bejelentkezési képernyő fogad, a tananyag nem töltődik be.
- Próbálkozz rossz jelszóval / ismeretlen felhasználónévvel.
- Jóváhagyott fiókkal a név és az e-mail is működik.
- Nyisd meg közvetlenül a következő címet kijelentkezve: `https://SAJAT_PROJECT_REF.supabase.co/storage/v1/object/public/study-materials/study-data.json`. Nem szabad olvasható tananyagot kapnod.
- Hozz létre egy második jóváhagyott fiókot és ellenőrizd, hogy nem látja az első haladását.
- Ellenőrizd a jegyzetlapozást, nagyítást, Canvas ábrákat, kvízt, és újrabelépéskor a korábbi haladást.
- Tilts le egy tagot, majd frissítsd az oldalt: ne férjen hozzá a tananyaghoz.
- Teszteld a jelszó-visszaállítást tényleges e-maillel.

## 11. Karbantartás, korlátok

- Haladás: fiókonkénti, tételenként egy adatbázissor. Több párhuzamos böngészőnél ugyanazon tétel legutolsó mentése felülírhatja az előzőt. A hibás mentés jelzést kap, és újrapróbálható.
- A munkamenet a böngészőfül sessionStorage-jában van; új fülnél újra be kell lépni (a böngésző munkamenet-visszaállításától függően). A jelszó nincs a böngésző tárhelyén eltárolva.
- RLS védi a szerveren levő fájlokat és adatokat. Egy jogosult felhasználó a már hozzáférhető anyagot lementheti vagy továbbadhatja; DRM/másolásvédelem nincs. Tartsd tiszteletben a jegyzetek szerzőinek jogait.
- A védelemhez fontos, hogy a bucket privát és RLS aktív maradjon; a nyilvános anyagok soha ne kerüljenek a repositoryba.
- A Supabase projekt infrastruktúráját, díjazását, e-mail szolgáltatását és kulcskezelését neked kell beállítanod/felügyelned. Az app nem igényel OpenAI API-kulcsot.
- A forrásfájlokat és a csomag tartalmát helyben ellenőriztük; tényleges Supabase projektben a telepítés után kell a fenti végponttól végpontig tartó teszteket végrehajtani.

## Hivatalos dokumentáció

- Supabase Auth: https://supabase.com/docs/guides/auth/passwords
- API-kulcsok: https://supabase.com/docs/guides/api/api-keys
- Storage hozzáférési szabályok: https://supabase.com/docs/guides/storage/security/access-control
- Edge Function gyors indítás: https://supabase.com/docs/guides/functions/quickstart
- E-mail átirányítások: https://supabase.com/docs/guides/auth/redirect-urls
- GitHub Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
