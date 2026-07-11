import 'dotenv/config';
import { fetchDiscussion } from './fetch';
import { summarizeDiscussion } from './summarize';
import { BriefOptions, WeatherBrief } from './types';

export async function briefWeather(options: BriefOptions): Promise<WeatherBrief> {
  const { office, product = 'AFD', version = 1 } = options;

  const discussion = await fetchDiscussion(office, product, version);
  const summary = await summarizeDiscussion(discussion.office, discussion.issuedAt, discussion.sections);

  return {
    office: discussion.office,
    issuedAt: discussion.issuedAt,
    sections: discussion.sections,
    summary,
  };
}

export type { BriefOptions, WeatherBrief, Section, SectionPriority } from './types';
