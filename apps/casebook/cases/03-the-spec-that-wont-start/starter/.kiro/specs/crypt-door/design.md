# Design Document

## Overview

One function, `greet(name)`, returns a greeting. Greetings are kept in a plain text list.

## Architecture

A single module with no outside dependencies.

## Components and Interfaces

- `greet(name: string): string` returns "Hello, <name>" or "Hello, stranger" when the name is empty.

## Data Models

- A greeting is one line of text.
