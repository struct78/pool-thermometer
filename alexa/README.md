# Alexa Skill As Code

This folder codifies the Alexa skill package for Pool Thermometer.

## Structure

- `skill-package/skill.json`: Skill manifest and endpoint configuration.
- `skill-package/interactionModels/custom/en-AU.json`: Interaction model.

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

3. Push interaction model:

```bash
ask smapi update-interaction-model \
  --skill-id "$ALEXA_SKILL_ID" \
  --stage development \
  --locale en-AU \
  --file file:alexa/skill-package/interactionModels/custom/en-AU.json
```

4. Build the model:

```bash
ask smapi build-skill-interaction-model \
  --skill-id "$ALEXA_SKILL_ID" \
  --stage development \
  --locale en-AU
```

5. Check build status:

```bash
ask smapi get-interaction-model-build-status \
  --skill-id "$ALEXA_SKILL_ID" \
  --stage development \
  --locale en-AU
```

## Notes

- Your runtime code is in `api/src/adapters/http/alexa-skill-router.ts`.
- Keep `ALEXA_VERIFY_SIGNATURE=true` in production.
- The endpoint URI must be HTTPS and publicly reachable.
