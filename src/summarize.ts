import Anthropic from '@anthropic-ai/sdk';
import { Section } from './types';

const client = new Anthropic();

export async function summarizeDiscussion(
  office: string,
  issuedAt: string,
  sections: Section[]
): Promise<string> {
  const primary = sections.filter((s) => s.priority === 'primary');
  const secondary = sections.filter((s) => s.priority === 'secondary');

  const formatSection = (s: Section) => `.${s.name}\n${s.content}`;

  const discussionText = [
    primary.map(formatSection).join('\n\n'),
    secondary.length > 0
      ? `--- Aviation / Marine (secondary) ---\n${secondary.map(formatSection).join('\n\n')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const message = await client.messages.create({
    model: 'claude-haiku-4-5',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: `You are summarizing an NWS Area Forecast Discussion issued by ${office} at ${issuedAt}.

Write a clear, plain-English summary for a general audience (not meteorologists). Structure it as 3–5 short paragraphs:
1. Lead with the most important near-term weather (next 24–48 hours).
2. Cover the short and long-term outlook.
3. Note any hazards, precipitation, or significant changes.
4. Briefly mention any notable aviation or marine impacts only if they are significant to the general public (e.g. dense fog, severe convection). Skip routine aviation/marine content.

Do not use bullet points. Do not repeat section headers. Write in plain, natural prose.

Here is the discussion:

${discussionText}`,
      },
    ],
  });

  const block = message.content[0];
  if (block.type !== 'text') {
    throw new Error('Unexpected response type from Claude');
  }

  return block.text;
}
