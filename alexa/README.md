# Alexa Skill As Code

This folder codifies the Alexa skill package for Pool Thermometer.

## Structure

- `skill-package/skill.json`: Skill manifest and endpoint configuration.
- `skill-package/interactionModels/custom/en-AU.json`: Interaction model.
- `skill-package/interactionModels/custom/en-US.json`: Interaction model.

## Prerequisites

1. Install ASK CLI: `npm i -g ask-cli`
2. Login: `ask init`
3. Set your existing skill id in an environment variable:
   - `export ALEXA_SKILL_ID=amzn1.ask.skill.your-skill-id`

## Deploy from code

Run from the repository root.

1. Update manifest and model files in this folder.
2. Push manifest package:

```bash
ask smapi update-skill-manifest \
  --skill-id "$ALEXA_SKILL_ID" \
  --stage development \
  --manifest file:alexa/skill-package/skill.json
```

3. Push interaction models:

```bash
ask smapi update-interaction-model \
  --skill-id "$ALEXA_SKILL_ID" \
  --stage development \
  --locale en-AU \
  --file file:alexa/skill-package/interactionModels/custom/en-AU.json

ask smapi update-interaction-model \
  --skill-id "$ALEXA_SKILL_ID" \
  --stage development \
  --locale en-US \
  --file file:alexa/skill-package/interactionModels/custom/en-US.json
```

4. Build both models:

```bash
ask smapi build-skill-interaction-model \
  --skill-id "$ALEXA_SKILL_ID" \
  --stage development \
  --locale en-AU

ask smapi build-skill-interaction-model \
  --skill-id "$ALEXA_SKILL_ID" \
  --stage development \
  --locale en-US
```

5. Check build status for both locales:

```bash
ask smapi get-interaction-model-build-status \
  --skill-id "$ALEXA_SKILL_ID" \
  --stage development \
  --locale en-AU

ask smapi get-interaction-model-build-status \
  --skill-id "$ALEXA_SKILL_ID" \
  --stage development \
  --locale en-US
```

## Invocation behavior

- For custom skills, one-shot phrasing still needs the invocation name unless Name-Free Interaction is enabled by Amazon.
- Use phrases like:
  - "Alexa, ask Pool Thermometer what is the pool temperature"
  - "Alexa, open Pool Thermometer"
  - after open: "what's the pool temperature?"

## Notes

- Your runtime code is in `api/src/adapters/http/alexa-skill-router.ts`.
- Keep `ALEXA_VERIFY_SIGNATURE=true` in production.
- The endpoint URI must be HTTPS and publicly reachable.
