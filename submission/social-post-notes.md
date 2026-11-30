# Social Blitz notes (not a post)

The prize is judged on original, non-AI writing, so write the post yourself. These are facts and moments from the build you can pick from. Cut anything that is not your honest opinion.

## Required
- The post must be public, must start with `#KiroweenHackathon26`, and must cover your favorite thing about Kiro and how it changed the way you develop.
- Post it between Oct 30 and Dec 4, 2026, then add the URL in the Devpost form. Check the current rules wording on the Devpost page before you post.

## Real moments to draw from
- A hook I wrote to protect my own rules blocked my own documentation. It matched text, not intent, so I had to narrow it to paths and commands.
- A custom agent with no shell tool wrote most of the lessons. Because it could not run the tests, nothing it wrote counted as working until I ran lint and the tests myself.
- Reading the installed IDE's code answered questions the docs did not (valid hook trigger names, how a file matcher sees a path, how steering is sent). Lesson text changed because of it.
- Kiro's first reply to my steering exercise did not include the marker word even though the steering file was correct. I rewrote the lesson to allow for that.
- A second app (the Casebook) was added without changing the engine. That was the test of whether the skeleton was real.
- The spec's task list is checked by the tool it describes.
- Stopping a slow interactive walkthrough and checking everything I could from files and the bundle instead.

## Things I should not claim
- That MCP, powers, the CLI or Crew were used. They were not.
- That the `lint-unit` hook fires in the IDE. It was only tested as a script.
- That property tests caught a bug. No such case is recorded.

## Your own questions to answer in the post
- What is your favorite Kiro feature, and what did you do differently because of it?
- What surprised you?
