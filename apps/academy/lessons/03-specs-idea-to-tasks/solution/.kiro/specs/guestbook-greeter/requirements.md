# Requirements Document

## Introduction

A small command-line greeter for visitors to the crypt. It takes a name and prints a welcome line. It reports a usage line when the name is missing.

## Glossary

- **Greeter**: The Node script `greet.mjs`.
- **Visitor**: The person who runs the Greeter.

## Requirements

### Requirement 1: Greet a visitor

**User Story:** As a visitor, I want to be welcomed by name, so that the crypt feels friendly.

#### Acceptance Criteria

1. THE Greeter SHALL be a single script named greet.mjs.
2. WHEN the Visitor gives a name, THE Greeter SHALL print "Welcome to the crypt, <name>".
3. IF the Visitor gives no name, THEN THE Greeter SHALL print a usage line and exit with code 1.
