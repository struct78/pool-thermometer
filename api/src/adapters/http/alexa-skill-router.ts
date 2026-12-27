import type { Application } from "express"
import {
  getIntentName,
  getRequestType,
  type HandlerInput,
  type RequestHandler,
  type ErrorHandler,
  SkillBuilders,
} from "ask-sdk-core"
import { ExpressAdapter } from "ask-sdk-express-adapter"
import { formatDistance } from "date-fns"
import { NotFoundError } from "../../application/errors/application-errors"
import type { TimePort } from "../../application/ports/time-port"
import { GetLatestTemperature } from "../../application/use-cases/get-latest-temperature"
import type { TemperatureReading } from "../../domain/temperature-reading"

export interface AlexaSkillRouterDependencies {
  getLatestTemperature: GetLatestTemperature
  timePort: TimePort
  endpointPath: string
  skillId: string | null
  verifySignature: boolean
}

export function formatLatestTemperatureSpeech(
  latest: TemperatureReading,
  nowTimestampMs: number,
): string {
  const distance = formatDistance(
    new Date(latest.date),
    new Date(nowTimestampMs),
    { includeSeconds: true },
  )
  return `The pool is ${latest.temperature.toFixed(1)} degrees. Last measurement was ${distance} ago.`
}

async function buildLatestTemperatureSpeech(
  getLatestTemperature: GetLatestTemperature,
  timePort: TimePort,
): Promise<string> {
  try {
    const latest = await getLatestTemperature.execute()
    return formatLatestTemperatureSpeech(latest, timePort.now())
  } catch (error) {
    if (error instanceof NotFoundError) {
      return "I don't have a pool temperature reading yet."
    }

    return "I had trouble reading the latest pool temperature right now."
  }
}

class LaunchRequestHandler implements RequestHandler {
  constructor(
    private readonly getLatestTemperature: GetLatestTemperature,
    private readonly timePort: TimePort,
  ) {}

  canHandle(handlerInput: HandlerInput): boolean {
    return getRequestType(handlerInput.requestEnvelope) === "LaunchRequest"
  }

  async handle(handlerInput: HandlerInput) {
    const speechText = await buildLatestTemperatureSpeech(
      this.getLatestTemperature,
      this.timePort,
    )

    return handlerInput.responseBuilder
      .speak(speechText)
      .reprompt("You can say, what's the pool temperature?")
      .getResponse()
  }
}

class GetPoolTemperatureIntentHandler implements RequestHandler {
  constructor(
    private readonly getLatestTemperature: GetLatestTemperature,
    private readonly timePort: TimePort,
  ) {}

  canHandle(handlerInput: HandlerInput): boolean {
    return (
      getRequestType(handlerInput.requestEnvelope) === "IntentRequest" &&
      getIntentName(handlerInput.requestEnvelope) === "GetPoolTemperatureIntent"
    )
  }

  async handle(handlerInput: HandlerInput) {
    const speechText = await buildLatestTemperatureSpeech(
      this.getLatestTemperature,
      this.timePort,
    )

    return handlerInput.responseBuilder.speak(speechText).getResponse()
  }
}

class HelpIntentHandler implements RequestHandler {
  canHandle(handlerInput: HandlerInput): boolean {
    return (
      getRequestType(handlerInput.requestEnvelope) === "IntentRequest" &&
      getIntentName(handlerInput.requestEnvelope) === "AMAZON.HelpIntent"
    )
  }

  handle(handlerInput: HandlerInput) {
    return handlerInput.responseBuilder
      .speak("You can ask, what's the pool temperature?")
      .reprompt("Try saying, what's the pool temperature?")
      .getResponse()
  }
}

class CancelAndStopIntentHandler implements RequestHandler {
  canHandle(handlerInput: HandlerInput): boolean {
    if (getRequestType(handlerInput.requestEnvelope) !== "IntentRequest") {
      return false
    }

    const intentName = getIntentName(handlerInput.requestEnvelope)
    return (
      intentName === "AMAZON.CancelIntent" || intentName === "AMAZON.StopIntent"
    )
  }

  handle(handlerInput: HandlerInput) {
    return handlerInput.responseBuilder.speak("Goodbye.").getResponse()
  }
}

class FallbackIntentHandler implements RequestHandler {
  canHandle(handlerInput: HandlerInput): boolean {
    return (
      getRequestType(handlerInput.requestEnvelope) === "IntentRequest" &&
      getIntentName(handlerInput.requestEnvelope) === "AMAZON.FallbackIntent"
    )
  }

  handle(handlerInput: HandlerInput) {
    return handlerInput.responseBuilder
      .speak(
        "I can help with pool temperature. Try asking, what's the pool temperature?",
      )
      .reprompt("Try saying, what's the pool temperature?")
      .getResponse()
  }
}

class SessionEndedRequestHandler implements RequestHandler {
  canHandle(handlerInput: HandlerInput): boolean {
    return (
      getRequestType(handlerInput.requestEnvelope) === "SessionEndedRequest"
    )
  }

  handle(handlerInput: HandlerInput) {
    return handlerInput.responseBuilder.getResponse()
  }
}

class GenericErrorHandler implements ErrorHandler {
  canHandle(): boolean {
    return true
  }

  handle(handlerInput: HandlerInput, error: Error) {
    console.error(error)

    return handlerInput.responseBuilder
      .speak("Sorry, I had trouble doing what you asked. Please try again.")
      .reprompt("Please try again.")
      .getResponse()
  }
}

export class AlexaSkillRouter {
  private readonly dependencies: AlexaSkillRouterDependencies

  constructor(dependencies: AlexaSkillRouterDependencies) {
    this.dependencies = dependencies
  }

  register(app: Application): void {
    const skillBuilder = SkillBuilders.custom()
      .addRequestHandlers(
        new LaunchRequestHandler(
          this.dependencies.getLatestTemperature,
          this.dependencies.timePort,
        ),
        new GetPoolTemperatureIntentHandler(
          this.dependencies.getLatestTemperature,
          this.dependencies.timePort,
        ),
        new HelpIntentHandler(),
        new CancelAndStopIntentHandler(),
        new FallbackIntentHandler(),
        new SessionEndedRequestHandler(),
      )
      .addErrorHandlers(new GenericErrorHandler())

    if (this.dependencies.skillId) {
      skillBuilder.withSkillId(this.dependencies.skillId)
    }

    const skill = skillBuilder.create()

    const adapter = new ExpressAdapter(
      skill,
      this.dependencies.verifySignature,
      this.dependencies.verifySignature,
    )

    app.post(this.dependencies.endpointPath, adapter.getRequestHandlers())
  }
}
