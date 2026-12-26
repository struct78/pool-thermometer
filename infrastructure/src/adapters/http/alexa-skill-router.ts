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
import { NotFoundError } from "../../application/errors/application-errors"
import { GetLatestTemperature } from "../../application/use-cases/get-latest-temperature"

export interface AlexaSkillRouterDependencies {
  getLatestTemperature: GetLatestTemperature
  endpointPath: string
  skillId: string | null
  verifySignature: boolean
}

class LaunchRequestHandler implements RequestHandler {
  constructor(private readonly getLatestTemperature: GetLatestTemperature) {}

  canHandle(handlerInput: HandlerInput): boolean {
    return getRequestType(handlerInput.requestEnvelope) === "LaunchRequest"
  }

  async handle(handlerInput: HandlerInput) {
    const speechText = await this.buildLatestTemperatureSpeech()

    return handlerInput.responseBuilder
      .speak(speechText)
      .reprompt("You can say, what's the pool temperature?")
      .getResponse()
  }

  private async buildLatestTemperatureSpeech(): Promise<string> {
    try {
      const latest = await this.getLatestTemperature.execute()
      return `The latest pool temperature is ${latest.temperature.toFixed(1)} degrees celsius.`
    } catch (error) {
      if (error instanceof NotFoundError) {
        return "I don't have a pool temperature reading yet."
      }

      return "I had trouble reading the latest pool temperature right now."
    }
  }
}

class GetPoolTemperatureIntentHandler implements RequestHandler {
  constructor(private readonly getLatestTemperature: GetLatestTemperature) {}

  canHandle(handlerInput: HandlerInput): boolean {
    return (
      getRequestType(handlerInput.requestEnvelope) === "IntentRequest" &&
      getIntentName(handlerInput.requestEnvelope) === "GetPoolTemperatureIntent"
    )
  }

  async handle(handlerInput: HandlerInput) {
    try {
      const latest = await this.getLatestTemperature.execute()

      return handlerInput.responseBuilder
        .speak(
          `The latest pool temperature is ${latest.temperature.toFixed(1)} degrees celsius.`,
        )
        .getResponse()
    } catch (error) {
      if (error instanceof NotFoundError) {
        return handlerInput.responseBuilder
          .speak("I don't have a pool temperature reading yet.")
          .getResponse()
      }

      return handlerInput.responseBuilder
        .speak("I had trouble reading the latest pool temperature right now.")
        .getResponse()
    }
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
        new LaunchRequestHandler(this.dependencies.getLatestTemperature),
        new GetPoolTemperatureIntentHandler(
          this.dependencies.getLatestTemperature,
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
