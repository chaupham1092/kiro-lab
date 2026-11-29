# Design Document

## Overview

One Node script, `greet.mjs`, reads the first command-line argument and prints one line.

## Architecture

The script runs from the command line. It has no files to read and no network calls.

## Components and Interfaces

- `greet.mjs`: reads `process.argv[2]`. With a name it prints `Welcome to the crypt, <name>` and exits with code 0. Without a name it prints `Usage: node greet.mjs <name>` and exits with code 1.

## Data Models

The only input is one text argument. There is no stored data.

## Error Handling

A missing name is the only error case. It prints the usage line and sets exit code 1.

## Testing Strategy

A test starts the script with and without a name and checks the output line and the exit code.
