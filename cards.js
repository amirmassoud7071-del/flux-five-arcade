/* Opt-in score cards, independent of the arcade's existing progress storage. */
const Cards = (() => {
    const KEY = 'flux-amir-cards-v1';
    const countries = new Set(('AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW').split(' '));
    const el = id => document.getElementById(id);
    const dialog = el('score-dialog'), form = el('score-form');
    const scopes = ['0', '1', '2', '3', '4', 'challenge'];
    let result = null;
    let category = 'challenge';
    const privacy = () => tr('الترتيب محلي لهذا المتصفح وغير مشترك بين الأجهزة. جميع البيانات اختيارية.', 'Rankings are local to this browser and are not shared across devices. All details are optional.');
    const regions = () => new Intl.DisplayNames([document.documentElement.lang], {type:'region'});
    const flagSource = code => 'flags/' + code.toLowerCase() + '.svg';
    const title = scope => scope === 'challenge' ? tr('تحدي الألعاب الخمس','Five-game challenge') : names()[Number(scope)];
    const scoreText = card => String(card.score) + (card.scope === 'challenge' ? '/500' : '');
    function read() {
        const list = JSON.parse(localStorage.getItem(KEY) ?? '[]');
        return Array.isArray(list) ? list.filter(card => card && typeof card.id === 'string' &&
            scopes.includes(card.scope) && Number.isInteger(card.score) && card.score >= 0 &&
            (card.scope !== 'challenge' || card.score <= 500)) : [];
    }
    function clearOffer() {
        if (dialog.open) dialog.close();
        el('score-dock').hidden = true;
        result = null;
    }
    function offer(scope, score) {
        const id = globalThis.crypto?.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint32Array(4)), part => part.toString(16).padStart(8,'0')).join('');
        result = Object.freeze({id, scope, score});
        el('score-open').textContent = tr('سجّل بطاقة بسكورك', 'Save a card with your score');
        el('score-open').hidden = false;
        el('score-status').textContent = '';
        el('score-dock').hidden = false;
    }
    el('score-open').onclick = () => {
        if (!result) return;
        form.reset();
        el('score-title').textContent = tr('سجّل بطاقة بسكورك', 'Save a card with your score');
        el('score-value').textContent = title(result.scope) + ' · ' + scoreText(result);
        el('score-privacy').textContent = privacy();
        el('score-name-label').textContent = tr('الاسم (اختياري)', 'Name (optional)');
        el('score-age-label').textContent = tr('السن (اختياري)', 'Age (optional)');
        el('score-country-label').textContent = tr('البلد (اختياري)', 'Country (optional)');
        el('score-save').textContent = tr('احفظ البطاقة', 'Save card');
        el('score-cancel').textContent = tr('إلغاء', 'Cancel');
        el('score-error').textContent = '';
        const labels = regions();
        const options = [...countries].map(code => [code, labels.of(code)]);
        options.sort((a,b) => a[1].localeCompare(b[1], document.documentElement.lang));
        form.elements.country.replaceChildren(new Option(tr('بدون بلد','No country'), ''),
            ...options.map(([code,name]) => new Option(name, code)));
        el('score-flag').hidden = true;
        dialog.showModal();
    };
    form.elements.country.onchange = () => {
        const code = form.elements.country.value;
        const flag = el('score-flag');
        flag.hidden = !countries.has(code);
        if (!flag.hidden) flag.src = flagSource(code);
    };
    el('score-cancel').onclick = () => dialog.close();
    form.onsubmit = event => {
        event.preventDefault();
        if (!result) return;
        const card = {...result};
        const player = form.elements.player.value.trim().slice(0,40);
        const age = form.elements.age.valueAsNumber;
        const country = form.elements.country.value;
        if (player) card.player = player;
        if (Number.isInteger(age) && age >= 1 && age <= 120) card.age = age;
        if (countries.has(country)) card.country = country;
        try {
            const cards = read();
            if (!cards.some(saved => saved.id === card.id)) {
                cards.push(card);
                localStorage.setItem(KEY, JSON.stringify(cards));
            }
        } catch {
            el('score-error').textContent = tr('تعذّر الحفظ. تحقق من مساحة التخزين وإعدادات المتصفح.', 'Could not save. Check browser storage and settings.');
            return;
        }
        category = card.scope;
        result = null;
        dialog.close();
        el('score-open').hidden = true;
        el('score-status').textContent = tr('حُفظت البطاقة في هذا المتصفح.', 'Card saved in this browser.');
        const view = document.createElement('button');
        view.textContent = tr('عرض الترتيب','View rankings');
        view.onclick = show;
        el('score-status').append(' ',view);
        view.focus();
    };
    function show() {
        stop();
        run = null;
        g = -1;
        lang.hidden = false;
        const article = document.createElement('article');
        article.className = 'leaderboard card-rankings';
        const heading = document.createElement('h2');
        heading.textContent = tr('أفضل 10 بطاقات محلية','Top 10 local score cards');
        const homeButton = document.createElement('button');
        homeButton.dataset.action = 'home';
        homeButton.textContent = tr('الألعاب','Games');
        const note = document.createElement('p');
        note.textContent = privacy();
        const filter = document.createElement('select');
        filter.id = 'score-category';
        filter.setAttribute('aria-label',tr('فئة النتائج','Score category'));
        filter.replaceChildren(...scopes.map(scope => new Option(title(scope),scope)));
        filter.value = category;
        const rows = document.createElement('ol');
        rows.className = 'leader-rows';
        const state = document.createElement('p');
        article.append(heading,homeButton,note,filter,state,rows);
        app.replaceChildren(article);
        function render() {
            category = filter.value;
            rows.replaceChildren();
            let cards;
            try { cards = read(); } catch {
                state.textContent = tr('تعذّرت قراءة البطاقات المحلية.','Could not read local cards.');
                return;
            }
            const top = cards.filter(card => card.scope === category).sort((a,b) => b.score - a.score).slice(0,10);
            state.textContent = top.length ? '' : tr('لا توجد بطاقات محفوظة بعد.','No saved cards yet.');
            const labels = regions();
            for (const [position, card] of top.entries()) {
                const row = document.createElement('li');
                row.className = 'leader-row';
                const rank = document.createElement('b');
                rank.textContent = String(position+1);
                const details = document.createElement('div');
                const player = document.createElement('bdi');
                player.textContent = typeof card.player === 'string' && card.player ? card.player : tr('بدون اسم','Anonymous');
                details.append(player);
                if (countries.has(card.country) || Number.isInteger(card.age)) {
                    const meta = document.createElement('small');
                    const parts = [];
                    if (countries.has(card.country)) {
                        const flag = document.createElement('img');
                        flag.className = 'country-flag';
                        flag.alt = '';
                        flag.src = flagSource(card.country);
                        meta.append(flag, ' ');
                        parts.push(labels.of(card.country));
                    }
                    if (Number.isInteger(card.age)) parts.push(tr('السن ','Age ') + card.age);
                    meta.append(parts.join(' · '));
                    details.append(meta);
                }
                const value = document.createElement('strong');
                value.textContent = scoreText(card);
                row.append(rank,details,value);
                rows.append(row);
            }
        }
        filter.onchange = render;
        render();
    }
    return {offer,clearOffer,show};
})();
