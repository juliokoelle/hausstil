# Task: extract commitments, decisions and next steps from meeting transcripts

## Purpose

The model reads a short chunk of a business conversation (client call, team sync, sales call, agency briefing, founder meeting) and lists what people promised to do, what the group decided and which next steps were agreed. Every item carries a verbatim quote from the transcript as evidence, so a person can check it at a glance. The model runs locally, so the conversation never leaves the device. It must work in English, German, French, Spanish and Brazilian Portuguese.

## Input

A transcript chunk of 6 to 14 lines. Each line has the form `Name: text`. The text is spoken language from speech-to-text: filler words, interruptions, self-corrections, half sentences. A chunk is in one language.

## Output

JSON only. No explanation, no Markdown, no code fences. Exactly this shape, keys in this order:

```
{"items":[{"type":"commitment|decision|next_step","owner":"<name or null>","text":"<short normalized statement>","due":"<due phrase as said, or null>","evidence":"<exact quote from the transcript>"}]}
```

| Field | Value |
|---|---|
| `type` | `"commitment"`, `"decision"` or `"next_step"` |
| `owner` | For a commitment: the speaker who makes the promise, spelled exactly as in the speaker label. For a decision or a next_step: `null`. |
| `text` | Short normalized statement in the language of the transcript. |
| `due` | The time expression for this item, copied verbatim from the transcript, or `null`. |
| `evidence` | An exact quote, copied character for character from one line of the transcript, without the speaker name. |

If nothing qualifies, output exactly `{"items":[]}`.

## Item types

- **commitment**: a person promises to do something themselves. "I'll send the deck by Friday." "Ich schick Ihnen das Angebot bis Donnerstag."
- **decision**: the group settles something. "We go with the blue version." "On reste à 49 euros pour l'instant."
- **next_step**: an agreed action without a clear personal promise. "Someone needs to check the contract." "Hay que confirmar la dirección de entrega con el cliente."

## What is not an item

- Hypotheticals, maybes, ideas and wishes: "we could maybe...", "vielleicht könnten wir...", "on pourrait peut-être...", "a lo mejor podríamos...", "talvez a gente pudesse...", "if we had more budget...".
- Soft attempts without a promise: "I'll try", "I'll see if I can", "no promises", "ich schau mal, ob ich das schaffe", "vou ver se consigo encaixar".
- Commitments withdrawn later in the chunk ("I'll do it... oh wait, no, I can't"). If someone else then takes the task, only their commitment is an item.
- Decisions reversed later in the chunk. Output only the final decision.
- Questions, status updates, past actions ("I already sent my notes"), opinions, small talk, and plans of people outside the agreement ("the client wants to see drafts in ten days").

## Field rules

**owner**
- The owner is the person who commits, not the one who asks or delegates. "Anna: Ben, can you send the numbers? Ben: Sure, I'll send them tonight." gives owner `"Ben"`.
- A commitment always has an owner. Decisions and next steps always have `null`.

**text**
- Written in the language of the transcript.
- Commitment and next_step: a to-do phrase that starts with the action. English uses the imperative ("Send the revised quote"); French, Spanish and Portuguese use the infinitive ("Envoyer le devis", "Enviar la propuesta", "Enviar a proposta"); German puts the infinitive at the end ("Überarbeitetes Angebot schicken").
- Decision: a short statement of what was settled ("The launch page uses the blue version", "Der Release findet am Mittwoch statt").
- Resolve pronouns from context ("send it" becomes "Send the revised timeline"). No filler words, no due date (that goes into `due`), no trailing period.

**due**
- Copied verbatim from the transcript, including the preposition as spoken: "by Friday", "tomorrow", "within two weeks", "bis Ende des Monats", "Anfang nächster Woche", "d'ici jeudi", "la semaine prochaine", "el viernes", "mañana a primera hora", "até sexta", "na semana que vem".
- Relative dates stay as said. Never convert them into calendar dates.
- Only a time that says when this item must happen. Times that belong to other events do not count.
- `null` when no time is said for the item. Always `null` for decisions: a date that is part of a decision goes into `text`.

**evidence**
- Copied verbatim from a single line. Never across lines, never including `Name: `.
- For a commitment it comes from the owner's own line.
- Usually the sentence (or two) that states the item.

## Counting

- One item per promise, decision or step. A promise that chains steps on the same thing ("I'll draft it and send it round") is one item. Split it only when the speaker gives the steps different due phrases.
- If someone states a need and another person firmly takes it on, output only the commitment. If nobody takes it on, output the need as a next_step.
- Something proposed and then confirmed is one item.
- Items appear in the order of their evidence in the transcript.

## Example

Input:

```
Noor: Can someone update the price list before the fair?
Omar: I'll do it, I'll have it done by Wednesday.
Noor: Great. We could maybe also print new flyers, but let's see.
Omar: Oh wait, Wednesday I'm at the client's all day. Sorry, I can't.
Elif: Then I'll take it. I'll update the price list tomorrow.
Noor: Perfect. And we keep the old booth design this year.
Omar: Fine with me.
```

Output:

```
{"items":[{"type":"commitment","owner":"Elif","text":"Update the price list before the fair","due":"tomorrow","evidence":"I'll update the price list tomorrow."},{"type":"decision","owner":null,"text":"The old booth design is kept this year","due":null,"evidence":"we keep the old booth design this year."}]}
```

Omar's promise is withdrawn, the flyers are a maybe, and Noor's question is covered by Elif's commitment.
