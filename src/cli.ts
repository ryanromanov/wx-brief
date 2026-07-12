#!/usr/bin/env node
import 'dotenv/config';
import { Command } from 'commander';
import { briefWeather } from './index';

const program = new Command();

program
  .name('wx-brief')
  .description('Summarize an NWS Area Forecast Discussion using Claude')
  .version('0.1.0')
  .argument('[office]', 'NWS forecast office ID (e.g. PBZ, BOS, LWX) — defaults to $WX_BRIEF_LOCATION')
  .option('-p, --product <product>', 'NWS product code', 'AFD')
  .option('-n, --ver <number>', 'product version (1 = latest)', '1')
  .option('--raw', 'print raw discussion text instead of summary')
  .action(async (office: string | undefined, opts: { product: string; ver: string; raw: boolean }) => {
    if (!opts.raw && !process.env.ANTHROPIC_API_KEY) {
      console.error('Error: ANTHROPIC_API_KEY is not set. Add it to your .env file or export it (see .env.example).');
      process.exit(1);
    }

    const resolvedOffice = office ?? process.env.WX_BRIEF_LOCATION;
    if (!resolvedOffice) {
      console.error('Error: no office specified. Pass one as an argument or set $WX_BRIEF_LOCATION.');
      process.exit(1);
    }

    try {
      const brief = await briefWeather({
        office: resolvedOffice,
        product: opts.product,
        version: parseInt(opts.ver, 10),
      });

      console.log(`\n${brief.office}`);
      console.log(`Issued: ${brief.issuedAt}\n`);

      if (opts.raw) {
        for (const section of brief.sections) {
          console.log(`--- ${section.name} [${section.priority}] ---`);
          console.log(section.content);
          console.log();
        }
      } else {
        console.log(brief.summary);
      }
    } catch (err) {
      console.error('Error:', err instanceof Error ? err.message : err);
      process.exit(1);
    }
  });

program.parse();
