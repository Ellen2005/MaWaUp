'use server';
/**
 * @fileOverview This file implements a Genkit flow for Text-to-Speech (TTS).
 *
 * - mawaTts - An asynchronous function that converts text to speech audio.
 * - MawaTtsInput - The input type for the mawaTts function.
 * - MawaTtsOutput - The return type for the mawaTts function.
 */
import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import wav from 'wav';

export const MawaTtsInputSchema = z.object({
  text: z.string().describe('The text to be converted to speech.'),
});
export type MawaTtsInput = z.infer<typeof MawaTtsInputSchema>;

export const MawaTtsOutputSchema = z.object({
  audio: z.string().describe('The base64 encoded WAV audio data URI.'),
});
export type MawaTtsOutput = z.infer<typeof MawaTtsOutputSchema>;

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs: any[] = [];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

export async function mawaTts(input: MawaTtsInput): Promise<MawaTtsOutput> {
  const { media } = await ai.generate({
    model: 'googleai/gemini-2.5-flash-preview-tts',
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Algenib' },
        },
      },
    },
    prompt: input.text,
  });

  if (!media) {
    throw new Error('No audio media was generated.');
  }

  const audioBuffer = Buffer.from(
    media.url.substring(media.url.indexOf(',') + 1),
    'base64'
  );

  const wavBase64 = await toWav(audioBuffer);

  return {
    audio: `data:audio/wav;base64,${wavBase64}`,
  };
}
