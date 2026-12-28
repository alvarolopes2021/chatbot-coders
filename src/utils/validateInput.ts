import { error } from "node:console";
import type { ValidationResult } from "../types";

export function validarInput(input: string, blocker: string[], maxLength = 1000): ValidationResult {
    const errors: string[] = [];

    if (!input || input.trim() === "") {
        errors.push("Input cannot be empty");
    }
    if (blocker.some(blockedWord => input.includes(blockedWord))) {
        errors.push("Input contains blocker words");
    }
    if (input.length > maxLength) {
        errors.push(`Input exceeds maximum length of ${maxLength}`);
    }
    return {
        isValid: errors.length === 0,
        errors
    }

}