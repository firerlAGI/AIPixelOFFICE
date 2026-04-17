interface SpeechBubbleSizing {
  widthClassName: string;
}

const SPEECH_BUBBLE_TIERS: Array<SpeechBubbleSizing & { maxLength: number }> = [
  {
    maxLength: 90,
    widthClassName: 'w-[min(18rem,calc(100vw-1.5rem))] sm:w-80',
  },
  {
    maxLength: 180,
    widthClassName: 'w-[min(22rem,calc(100vw-1.5rem))] sm:w-[22rem] md:w-[24rem]',
  },
  {
    maxLength: 320,
    widthClassName: 'w-[min(26rem,calc(100vw-1.5rem))] sm:w-[26rem] md:w-[30rem] lg:w-[32rem]',
  },
  {
    maxLength: Number.POSITIVE_INFINITY,
    widthClassName: 'w-[min(32rem,calc(100vw-1.5rem))] sm:w-[32rem] md:w-[36rem] lg:w-[40rem]',
  },
];

export const getSpeechBubbleSizing = (content: string): SpeechBubbleSizing => {
  const normalizedLength = content.trim().length;
  const matchedTier = SPEECH_BUBBLE_TIERS.find((tier) => normalizedLength <= tier.maxLength);

  return matchedTier ?? SPEECH_BUBBLE_TIERS[SPEECH_BUBBLE_TIERS.length - 1];
};
