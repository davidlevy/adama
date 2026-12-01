// The list views of the city menu, filtered by what is typed in the search field: the cities grouped by country (the groups flow in columns),
// or, with `flat`, one alphabetical grid of cities without the countries.
import { CTRY, CO } from '../../data/countries';
import { IC, LT } from '../../data/icons';
import { cityName } from '../../data/cities';
import { LANGS } from '../../types';
import { useLang, useT } from '../store';
import type { CityEntry, MenuApi } from './types';

/** Lower case and without accents, to compare what is typed with the names. */
export const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** A city matches when one of its names (or its country) has a word that starts with what was typed:
 *  "t" finds Tel Aviv and Tiberias, "ra" finds Ra'anana and Rafah... `query` is already normalized. */
export function matches(c: CityEntry, query: string, lang: 'fr' | 'en' | 'he'): boolean {
  if (!query) return true;
  const names = [...LANGS.map((l) => c.names?.[l]), c.name.split(',')[0], CO(c.co)[lang]];
  return names.some(
    (n) =>
      n &&
      normalize(n)
        .split(/[\s\-’'.]+/)
        .some((w) => w.startsWith(query)),
  );
}

interface Props {
  api: MenuApi;
  query: string;
  flat?: boolean; // one alphabetical grid, no country titles
  onPick(): void; // a city was chosen (the menu may close)
}

export function CityList({ api, query, flat, onPick }: Props) {
  const lang = useLang(),
    T = useT(),
    q = normalize(query.trim());
  const nameOf = (c: CityEntry) => cityName(c, lang);

  const row = (c: CityEntry) => (
    <li
      key={c.slug}
      data-slug={c.slug}
      role="option"
      class={c.slug === api.current.slug ? 'on' : ''}
      onClick={() => {
        api.go(c.slug);
        onPick();
      }}
    >
      <span class="cn2">{nameOf(c)}</span>
      <i class="ly">
        {(c.has ?? [])
          .filter((x) => IC[x])
          .map((x) => (
            <b key={x} title={T(LT[x])} dangerouslySetInnerHTML={{ __html: IC[x] }} />
          ))}
      </i>
    </li>
  );
  const byName = (a: CityEntry, b: CityEntry) => nameOf(a).localeCompare(nameOf(b), lang);

  if (flat) {
    const cities = api.cities.filter((c) => matches(c, q, lang)).sort(byName);
    return <div class="cmg flat">{cities.length ? <ul>{cities.map(row)}</ul> : <p class="cmn0">{T('nocity')}</p>}</div>;
  }

  const byCountry = new Map<string, CityEntry[]>();
  for (const c of api.cities) {
    if (!matches(c, q, lang)) continue;
    const code = c.co || 'IL';
    byCountry.set(code, [...(byCountry.get(code) ?? []), c]);
  }
  const codes = [...byCountry.keys()].sort((a, b) => CTRY[lang][a].localeCompare(CTRY[lang][b], lang));
  if (!codes.length)
    return (
      <div class="cmg">
        <p class="cmn0">{T('nocity')}</p>
      </div>
    );

  return (
    <div class="cmg">
      {codes.map((code) => (
        <section key={code}>
          <h4>{CTRY[lang][code]}</h4>
          <ul>{(byCountry.get(code) as CityEntry[]).slice().sort(byName).map(row)}</ul>
        </section>
      ))}
    </div>
  );
}
