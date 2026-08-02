export type AuthActionState =
  | {
      status: "idle"
    }
  | {
      status: "success"
      message?: string
      nextStep?: "VERIFY_EMAIL" | "RESET_PASSWORD" | "COMPLETE" | "VERIFY_RESET"
      challengeId?: string
      resetGrantToken?: string
      isExisting?: boolean
    }
  | {
      status: "error"
      message: string
      fieldErrors?: Record<string, string[]>
      retryAfterSeconds?: number
    }
