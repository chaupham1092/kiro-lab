# Requirements Document

## Introduction

The Crypt Door greets each visitor of the crypt by name.

## Glossary

- **Door**: the small program that chooses a greeting
- **Visitor**: the person whose name is given to the Door

## Requirements

### Requirement 1: Greet a visitor

**User Story:** As a visitor, I want to be greeted by name, so that I feel welcome.

#### Acceptance Criteria

1. WHEN a visitor gives a name, THE Door SHALL return a greeting that contains that name.
2. IF the name is empty, THEN THE Door SHALL return "Hello, stranger".
