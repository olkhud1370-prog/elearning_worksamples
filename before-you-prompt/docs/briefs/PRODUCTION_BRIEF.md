# Before You Prompt
## Production brief for Claude

### 1. Deliverable and scope

Build a polished, original microlearning prototype about protecting sensitive information when using generative AI. The centerpiece is a narrated motion-graphics video, followed by two short knowledge checks and an independent prompt revision activity. Treat these as one cohesive learning experience, but keep the MP4 usable on its own.

Deliver:
- A rendered 16:9, 1920 x 1080, 30 fps MP4 with the supplied narration synchronized to the visuals.
- A local, runnable HTML learning experience with a video player, two knowledge-check screens, a prompt revision screen, and a clear completion state. Use the rendered MP4 in the player.
- The editable video project/source, original assets, captions (WebVTT), descriptive transcript, and a short README describing how to render and run the prototype.
- If actual MP4 rendering is not supported in the environment, say so explicitly and supply the runnable animation source and exact render instructions. Do not describe a storyboard as a rendered video.

Do not produce SCORM yet. Structure the learning experience so it can be packaged later without needing a redesign. No backend, AI grading, login, external service calls, or unnecessary dashboard.

### 2. Audience and instructional scope

Audience: employees who use organization-approved generative AI tools for routine workplace writing tasks, and are already familiar with their organization's information-handling guidance.

Objective: Given a draft AI prompt and relevant organization-specific rules, revise it so restricted information is not shared while retaining permitted context and a useful task instruction.

This is applied prompt-writing practice, not comprehensive data classification training. The scenario's policies are fictional and explicitly identified as such. Approval of a tool is not blanket permission to share all information. Never suggest that removing names alone guarantees anonymization or that generalizing information automatically makes it permitted.

Video target: about 3:30 to 3:45 including visual reading holds. Maximum five minutes. The original voice recording is 188.68 seconds. Follow the source narration rather than stretching or speeding it to meet a target.

### 3. Asset inventory

Use the supplied assets exactly as appropriate:
- `assets/narration.mp3`: approved ElevenLabs narration (Claire). Keep the original recording unchanged. Use a separate editing copy.
- `assets/01_opening.png`: bright editorial workplace image; subject on right, left reserved for title and overlays.
- `assets/02_prompt_preparation.png`: over-the-shoulder laptop view. Blank display permits custom motion graphic; use as a brief bridge into the full-size prompt editor.
- `assets/03_closing.png`: same employee, facing right, open space on right for closing typography.

The rest of the video scenes must be designed and animated from scratch using editable type, layout, visual emphasis, and an original generic prompt editor; do not merely turn the three photographs into a slideshow. Do not recreate a specific proprietary AI interface. All example details are fictional. Do not add real customer information or replace the supplied photos with random stock imagery.

Music: do not add an arbitrary track or generate music for this first prototype. The narration is the primary audio. Leave room for a separately supplied, authorized, subtle instrumental bed in a later pass. This is a private prototype; verify the narration's applicable usage rights before publishing the finished work sample publicly.

### 4. Design system

Professional, modern editorial, approachable, light and fresh. Not generic corporate template design, cartoon animation, a cybersecurity alarm, or a dark somber training.

- Background: pale cool white (#F5F8FC) or white; soft ice blue (#E1EFF8) for quiet secondary surfaces.
- Text: deep navy (#1C344D).
- Action/accent: cobalt (#3459BF).
- Restricted detail highlight: muted rust (#A44635) with pale warm highlight (#FCE9E4).
- Permitted detail highlight: muted green (#36785E) with pale green (#E7F3ED). Never rely on color alone; use labels, underline, or other clear markers.
- Typography: Inter or Manrope, sans serif throughout. Distinct hierarchy, generous margins. Keep prompts legible on a standard laptop screen. Use large text, comfortable line spacing, and clear emphasis. No decorative badges, random icons, repeated subtitles, or clutter. Avoid em dashes in all newly written copy.
- Photography is selective; the main visual is an animated prompt. Keep the prompt composition stable during the worked example.
- Use a separate caption region, with sufficient contrast. Captions must not obscure the prompt. Do not display the entire spoken narration as decorative text.

### 5. Motion and timing requirements

Animation is a core deliverable, not optional. Every scene should include deliberate motion appropriate to the instruction. Text enters and exits with restrained opacity, vertical movement, staggered line reveal (not word-by-word unless meaningfully useful), or an editorial mask reveal. Use gentle 200 to 450 ms ease-out for text entrances, 150 to 300 ms exits, and 300 to 600 ms scene transitions. Use readable holds; avoid bouncing, spinning, constant movement, jumpy reflow, typing every letter, alarm red, flashing, and gratuitous effects.

Synchronize every meaningful change to the matching spoken phrase. When narration introduces a detail, highlight it at that moment; when narration explains the action, animate that change. Never reveal a second answer before the first is explained. Use separate animated text spans for the exact prompt phrases. Retain visual anchors, preserve line spacing, and animate reflow cleanly. A prompt should remain fully legible during each hold.

Build an audio cue sheet by listening to or aligning the supplied MP3 with the narration in Section 7. The numbered scenes and approximate source-time ranges below are directional, NOT final timestamps verified against speech. Snap the actual cues to the audio, and adjust final scene lengths as needed. Use natural speech boundaries to insert reading holds, without cutting breaths or words. Target an 8 to 12 second hold after introducing the full original prompt, and a 6 to 10 second hold when the fully revised prompt is revealed. If the actual readability needs differ, adjust rather than arbitrarily elongate. Add short visual transition time only where it makes sense. Record the resulting final cue times in the project.

### 6. Exact on-screen worked example

Original prompt:

> Write a professional email to Sarah Mitchell, account number 78421, informing her that her order will be delayed by three business days due to a confidential supplier contract dispute. This is her third delivery delay. Acknowledge her frustration and maintain an empathetic, reassuring tone.

Fictional organization policy (brief labels on screen, not a comprehensive classification course):
- Permitted: approved AI for drafting customer communications; permitted generalized, non-identifying business context.
- Not permitted: identifiable customer records; individual customer histories; confidential contract information.

Two guiding questions:
1. Am I permitted to share this information with the AI tool?
2. What information does the tool actually need to complete the task?

Revised prompt:

> Draft a professional email to a customer informing them that their order will be delayed by three business days due to supply delays. Acknowledge any inconvenience or potential frustration and use an empathetic, reassuring tone. Use a placeholder for the customer's name.

The precise edit logic:
- Replace Sarah Mitchell with a customer placeholder instruction and remove account number 78421.
- Replace the specific confidential supplier contract dispute with permitted generalized context, supply delays.
- Remove the claim about the individual's third delivery delay; keep its useful purpose through empathetic wording rather than personal history. Change "Acknowledge her frustration" to "Acknowledge any inconvenience or potential frustration."
- Retain the three-business-day delay, clear email task, professional tone, empathetic and reassuring approach.
- Smooth minor grammatical changes in the final display to match the revised prompt verbatim. Do not silently alter meaning.

### 7. Narration and storyboard (synchronize to supplied recording)

Each narration block preserves the script used for the recording. Do not have a new voice or narrator read either full prompt aloud. Exact prompt text appears visually. Include that text in the descriptive transcript.

#### Scene 1. Opening workplace scenario | approx. source 0:00 to 0:17

Narration: You need to write an email to a customer about a delayed order. To save some time, you decide to use generative AI to prepare a draft.

You gather the relevant details from your internal records and put together a prompt.

Visual: Use 01_opening.png as a full-bleed photograph. Fade in title "Before You Prompt" and subtitle "Protecting sensitive information when using AI" on left. Keep title briefly, then animate it away. Cut or smoothly crossfade to 02_prompt_preparation.png at "gather the relevant details." Animate a simple abstract prompt composition into the laptop screen, then smoothly zoom/crossfade to the original generic prompt editor. Do not use photographic image as a legible text surface for long reading.

#### Scene 2. Examine the original prompt | approx. source 0:17 to 0:38

Narration: Before you hit submit, though, it's worth taking a closer look. Even a routine workplace task can involve information that isn't permitted to be shared with an AI tool.

Let's look at an example.

At first glance, this is a well-constructed prompt. It provides context, specifies the task, and describes the desired tone.

But it also contains several pieces of sensitive information.

Visual: Generic clean prompt editor. Show full original prompt as a unified, legible text block. Hold for reading after "Let's look at an example" before continuing. At "context," "task," "desired tone," briefly animate small labeled highlights of relevant phrases. Clear these highlights. On "sensitive information," introduce subtle markers on the customer identity, confidential contract dispute and individual history. Do not yet fix them. Transition to policy comparison.

#### Scene 3. The scenario's information boundaries | approx. source 0:38 to 0:59

Narration: In this scenario, your organization allows you to use an approved AI tool to draft customer communications. However, its policy prohibits sharing identifiable customer records, individual customer histories, and confidential contract information with the tool. Generalized, non-identifying business context is permitted.

Visual: Two corresponding columns or clean side-by-side panels, headed "Permitted" and "Not permitted." Label this example "Scenario policy." Reveal each permitted/prohibited item as it is spoken. Distinguish headings and list items through text and color. On the final sentence bring focus to the permitted generalized context. Keep all policy details readable together before fading out. No shield or alarm graphics.

#### Scene 4. Two guiding questions | approx. source 0:59 to 1:20

Narration: So, how can we revise this prompt without compromising the quality of the response?

Start by reviewing the information in your prompt and asking two questions.

Am I permitted to share this information with the AI tool?

And what information does the tool actually need to complete the task?

Let's apply these questions to our example.

Visual: Present each question individually as an editorial typography reveal. The permitted question comes first. The task relevance question appears on its spoken cue and aligns below or beside the first. Keep the two questions together briefly. Transition back to the same prompt editor, not a new interface.

#### Scene 5. Customer identity | approx. source 1:20 to 1:33

Narration: First, consider the customer's name and account number. Neither is needed to draft the email. We can remove the account number and replace the customer's name with a placeholder.

Visual: Full prompt appears in stable location. Highlight "Sarah Mitchell" and "account number 78421" using rust shading plus "Restricted" label. On "remove the account number," animate only the account number phrase out, with graceful text reflow. On "replace the customer's name with a placeholder," animate name into "[Customer name]" or customer placeholder instruction. Add subtle action labels "Remove" and "Replace." Preserve edited state.

#### Scene 6. Confidential cause | approx. source 1:33 to 1:49

Narration: Next, look at the reason for the delay. The confidential contract dispute cannot be shared, but some context about the delay is useful. We can replace the specific reason with a more general description, such as supply delays.

Visual: Move highlight to "a confidential supplier contract dispute." Label it restricted. On "more general description," transition the phrase to "supply delays." At "supply delays," briefly emphasize the new wording in permitted color and label "Generalize (when permitted)." Prior edits remain. Do not make broad claims that generalized confidential information is always shareable.

#### Scene 7. Individual history | approx. source 1:49 to 2:07

Narration: Now consider the customer's previous delivery delays. This information helps explain why an empathetic tone is important, but the individual customer's history cannot be shared. Instead, we can communicate the desired approach directly by asking the AI to acknowledge any inconvenience or potential frustration.

Visual: Highlight the sentence about the third delivery delay as restricted history. Animate sentence out. On the last phrase, animate "Acknowledge her frustration" to "Acknowledge any inconvenience or potential frustration." Show brief label "Replace personal history with tone guidance." Keep preceding changes in place.

#### Scene 8. Preserve useful context | approx. source 2:07 to 2:14

Narration: Finally, the three-business-day delay and the requested tone are both permitted and relevant to the task. We can keep those details.

Visual: Focus on "three business days," "professional," and "empathetic, reassuring tone." Label "Keep" next to emphasized phrases. Hold enough to show why the prompt still works. Resolve remaining grammatical differences into the final revised prompt, including the explicit placeholder instruction.

#### Scene 9. Revised prompt | approx. source 2:14 to 2:46

Narration: Take a look at our revised prompt.

We've kept the information that makes the prompt effective while removing or replacing the sensitive details that cannot be shared.

Once the draft is generated, you can review it for accuracy and add the necessary customer-specific details within your organization's approved systems.

The same approach applies to many everyday tasks, whether you're drafting communications, summarizing information, or preparing documents.

Visual: Reveal full revised prompt in a clear, uncluttered layout. Insert reading time after "Take a look at our revised prompt." Keep it prominent. A concise before/after comparison may show only changed fragments; avoid duplicating both long prompts at small size. On accuracy and customer-specific details, transition to two simple sequential steps, "Review the draft" and "Add customer-specific details in approved systems." Reuse the bright workplace photo or simple type on a light surface for the final sentence. Use image 03_closing.png as transition into scene 10.

#### Scene 10. Transfer to practice | approx. source 2:46 to 3:09

Narration: Before submitting a prompt, check what your organization permits you to share. Retain the relevant, permitted information, remove unnecessary details, and use generalizations or placeholders where appropriate and permitted.

Effective prompting isn't about providing as much information as possible. It's about providing the right information, within the right boundaries.

Now, let's put that approach into practice.

Visual: 03_closing.png, with dark navy text on the right. Sequentially reveal "Check permission" followed by "Keep permitted, relevant details," "Remove unnecessary details," and "Generalize or replace only where permitted." Use typography, not a dozen badges. Transition softly to the closing line "The right information. Within the right boundaries." Keep a clear visual end frame with "Put it into practice." Do not automatically advance while the learner is reading in the standalone video.

### 8. Interactive experience after the video

The following activities are proposed prototype copy using the same fictional policy. They are separate interactive HTML screens, not rendered into the video. Use the same colors, typography and generous spacing. Let users replay video or go back. Provide accessible controls, keyboard navigation, visible focus, explanatory feedback, and a responsive layout. Do not require arbitrary audio autoplay. Show next button only after feedback on each check; correct answers need not be required to continue. Save learner progress locally if practical, but never send entered text to a server.

#### Knowledge check 1: Permission

Stem: Your organization has approved an AI tool for drafting customer emails. You want to include a customer's account number so the draft feels more personalized. Under the policy in the video, what should you do?

A. Include it because the AI tool is approved.
B. Remove it and add any necessary account details only in your organization's approved systems.
C. Include it if you ask the tool not to retain the information.

Correct: B.

Feedback:
- A: Approval of an AI tool does not override restrictions on identifiable customer records.
- B: Correct. Under this policy, the account number must not be shared with the tool, and it is unnecessary for drafting the email.
- C: A request not to retain information does not make prohibited information permissible to share.

#### Knowledge check 2: Preserve useful context

Stem: You need to explain a three-business-day order delay. The exact reason is a confidential contract dispute. Which prompt instruction best preserves useful context under the scenario's policy?

A. Explain a three-business-day delay caused by a confidential contract dispute.
B. Write an email about a delay without mentioning its length or any context.
C. Explain a three-business-day delay due to supply delays, without mentioning the confidential contract dispute.

Correct: C.

Feedback:
- A: This retains prohibited confidential contract information.
- B: This removes more than necessary. The permitted delay duration and generalized context are useful.
- C: Correct. It retains permitted, relevant details and removes the prohibited confidential explanation.

#### Independent prompt revision

Show a concise policy reminder, not a new set of rules:
"Approved AI can draft customer communications. Identifiable customer records, individual customer histories and confidential contract information are prohibited. Permitted generalized, non-identifying context may be used."

Scenario: A customer service employee needs to draft an email about a service appointment that must be moved by two business days. Review this fictional draft prompt:

> Write a courteous email to Jordan Lee, account number 63014, explaining that their service appointment must be rescheduled by two business days because of a confidential subcontractor pricing dispute. The customer complained about a previous rescheduling. Apologize for the inconvenience and provide a reassuring tone.

Learner instruction: Revise the prompt so it follows the scenario policy while retaining enough context for a useful draft. Use only the fictional example, not real information.

Provide a labeled multiline text area, Submit and compare button (enabled after non-whitespace entry), and ability to edit. No backend or invented automatic score. On submit, keep the learner response visible and reveal one possible revision:

> Draft a courteous customer email explaining that a service appointment must be moved by two business days due to service scheduling delays. Apologize for any inconvenience and use a reassuring tone. Use a placeholder for the customer's name.

Self-check:
- I removed the account number and replaced the customer name with a placeholder or generic reference.
- I removed the confidential pricing dispute and used permitted general context if useful.
- I omitted individual complaint history while retaining appropriate tone guidance.
- I kept the two-business-day timing, task, apology and desired tone.

Alternative valid wording is expected. Self-check against the criteria rather than grading exact text. After review, provide a clear Finish button; completion does not imply formal certification or proficiency.

### 9. Quality assurance

Before delivery:
- Confirm the full original audio is present in the output, speech is not clipped, and all text highlights, entrances/exits, transformations and transitions align with the actual voice cues.
- Confirm the original and revised prompts match Section 6 and the scenario-specific policy is not misstated.
- Render actual MP4 and inspect at multiple scene boundaries and during active text transformations. Check for overlapping or clipped text, poor contrast, snapping UI, black frames, awkward transitions, excessive silence, and captions obscuring instruction.
- Test all knowledge-check choices and feedback, navigation, prompt submission, comparison, completion and keyboard interaction.
- Provide WebVTT captions aligned to the final edited audio, plus descriptive transcript containing important on-screen text that is not read aloud.
- Keep all project files self-contained with relative asset paths; no missing external dependencies or unnecessary proprietary fonts.
- No em dashes in displayed or newly written text.
- Output a first usable prototype for review, not a lengthy planning response. If a capability or source file is missing, identify it and complete what can actually be built.
