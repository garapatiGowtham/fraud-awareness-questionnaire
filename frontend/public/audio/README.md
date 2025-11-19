# Audio Files for Questions

## Directory Structure

```
frontend/public/audio/
├── english/
│   ├── q1.mp3
│   ├── q2.mp3
│   ├── q3.mp3
│   └── ... (up to q25.mp3)
└── telugu/
    ├── q1.mp3
    ├── q2.mp3
    ├── q3.mp3
    └── ... (up to q25.mp3)
```

## Naming Convention

- Audio files should be named exactly as the question IDs from the JSON file
- Format: `{questionId}.mp3`
- Examples:
  - `q1.mp3` for question with id "q1"
  - `q2.mp3` for question with id "q2"
  - etc.

## Audio File Requirements

- **Format**: MP3 (recommended for best browser compatibility)
- **Quality**: 128kbps or higher
- **Sample Rate**: 44.1kHz or 48kHz
- **Channels**: Mono (sufficient for speech) or Stereo
- **Duration**: Keep recordings concise and clear
- **Volume**: Normalize audio levels for consistency

## Recording Guidelines

### English Audio

- Use clear, professional pronunciation
- Speak at a moderate pace (not too fast, not too slow)
- Use a neutral, helpful tone
- Ensure good audio quality with minimal background noise

### Telugu Audio

- Use natural Telugu pronunciation
- Speak clearly and distinctly
- Use appropriate intonation for questions
- Consider regional Telugu accents based on your target audience

## File Placement

1. Record your English questions and save them as MP3 files
2. Place English audio files in: `frontend/public/audio/english/`
3. Record your Telugu questions and save them as MP3 files
4. Place Telugu audio files in: `frontend/public/audio/telugu/`

## Example Files Needed

Based on your questions.json, you'll need these files:

### English Directory

- q1.mp3 - "Has anyone tried to scare you saying an arrest warrant has been issued in your name?"
- q2.mp3 - "Did they threaten that if you don't respond, an arrest order will be executed immediately?"
- q3.mp3 - "Are they claiming that a non-bailable case has been filed against you?"
- ... (continue for all questions)

### Telugu Directory

- q1.mp3 - "మీ పేరుతో అరెస్ట్ వారెంట్ జారీ అయ్యిందని ఎవరైనా భయ పెట్టారా?"
- q2.mp3 - "మీరు స్పందించకపోతే వెంటనే అరెస్ట్ ఆర్డర్ అమలవుతుందని బెదిరించారా?"
- q3.mp3 - "మీ మీద నాన్ బాయిలబుల్ కేసు నమోదైందని చెబుతున్నారా?"
- ... (continue for all questions)

## Testing

- Test each audio file in a web browser to ensure compatibility
- Verify audio plays correctly on different devices
- Check volume levels are consistent across all files
- Ensure no audio artifacts or distortion

## Fallback Behavior

If an audio file is missing or fails to load:

1. The system will show an error message
2. Users can still read the question text
3. The application will continue to function normally
