/* Avenor individual assessment content (Making Effective Project Decisions).
   Demonstration data only: the answer key is visible in this file by design
   (client-side scoring for a portfolio prototype, not secure exam content). */
window.AVENOR_ASSESSMENT = {
  "title": "Individual assessment: Making Effective Project Decisions",
  "intro": "This takes about 8 to 10 minutes. For Questions 1 to 7, choose the best answer. For Question 8, write a short update.",
  "role": "You are a junior project engineer. These rules apply to every question:",
  "rules": [
    "Signed inspection records establish whether an inspection is complete.",
    "You maintain the submittal register using verified records. You can also check records, document requests and report status.",
    "The authorized review response determines a submittal's review status.",
    "The designated reviewer makes technical review decisions, including approval of technical changes.",
    "The project manager resolves competing priorities."
  ],
  "questions": [
    {
      "id": 1,
      "type": "single_choice",
      "scenario": ["A shared tracker lists a safety inspection as complete. You look for the signed inspection record and cannot find one. A project coordinator asks you to confirm the status."],
      "question": "What should you do?",
      "options": [
        { "id": "A", "text": "Report it as complete and name the tracker as your source." },
        { "id": "B", "text": "Look into the discrepancy before you report a status." },
        { "id": "C", "text": "Report that it failed, because there is no signed record." },
        { "id": "D", "text": "Change the tracker to incomplete and close the request." }
      ],
      "correctOption": "B",
      "feedbackCorrect": "That's right. Only the signed record establishes completion, so the status is unresolved until you investigate.",
      "feedbackIncorrect": "Not quite. Look into the discrepancy first. Only the signed record establishes completion, so the tracker is not enough. A missing record also does not prove that the inspection failed or did not happen."
    },
    {
      "id": 2,
      "type": "single_choice",
      "scenario": ["It is 9:00 a.m. You have two requests due by 10:00 a.m. and enough time to finish both."],
      "details": [
        { "label": "Folder cleanup", "text": "received at 8:15 a.m. and marked urgent. No other work depends on it." },
        { "label": "Equipment status update", "text": "received at 8:40 a.m. The site supervisor needs it to assign crews at a 10:00 a.m. meeting." }
      ],
      "question": "Which should you do first?",
      "options": [
        { "id": "A", "text": "The folder cleanup, because it is marked as urgent." },
        { "id": "B", "text": "The folder cleanup, because it was requested first." },
        { "id": "C", "text": "The status update, because a meeting depends on it." },
        { "id": "D", "text": "Neither, until the project manager sets the order." }
      ],
      "correctOption": "C",
      "feedbackCorrect": "That's right. The deadlines match, so impact decides. Crew assignments depend on the status update, and nothing depends on the cleanup.",
      "feedbackIncorrect": "Not quite. Do the status update first, because crew assignments depend on it. An urgent label or an earlier request does not mean greater impact. You can finish both on time, so the project manager has no conflict to resolve."
    },
    {
      "id": 3,
      "type": "single_choice",
      "scenario": ["A survey team plans to finish its site survey on Thursday but says additional checks may extend the work to Friday. No revised completion date has been confirmed."],
      "question": "What should you report?",
      "options": [
        { "id": "A", "text": "Thursday is still planned, but Friday is possible." },
        { "id": "B", "text": "The survey will now be completed on Friday." },
        { "id": "C", "text": "The survey has been delayed by one day." },
        { "id": "D", "text": "The survey has no planned completion date at this time." }
      ],
      "correctOption": "A",
      "feedbackCorrect": "That's right. You gave the current plan and stated the uncertainty. A possible change is not a confirmed change.",
      "feedbackIncorrect": "Not quite. Report that Thursday is still planned but Friday is possible. The delay is not confirmed, so do not report it as fact. The Thursday plan also still stands until it is changed."
    },
    {
      "id": 4,
      "type": "single_choice",
      "scenario": ["Your submittal register lists a submittal as Under review. The latest authorized review response, for the same revision, says Approved."],
      "question": "What should you do?",
      "options": [
        { "id": "A", "text": "Ask the designated reviewer to approve the register change." },
        { "id": "B", "text": "Ask the project manager to update the register for you." },
        { "id": "C", "text": "Leave the register as it is until the next project meeting." },
        { "id": "D", "text": "Update the register, cite the response and flag the change." }
      ],
      "correctOption": "D",
      "feedbackCorrect": "That's right. You maintain the register from verified records, so this is yours to do. Flagging the change tells others the earlier status was out of date.",
      "feedbackIncorrect": "Not quite. Update the register, cite the response and flag the change. The technical decision has already been made, and you are only recording it, so you do not need approval. Waiting leaves others working from an outdated status."
    },
    {
      "id": 5,
      "type": "single_choice",
      "scenario": ["A site supervisor asks you to approve a proposed equipment installation change today to avoid a schedule delay."],
      "question": "What should you do?",
      "options": [
        { "id": "A", "text": "Approve the change now and tell the designated reviewer afterward." },
        { "id": "B", "text": "Document the request and send it to the designated reviewer." },
        { "id": "C", "text": "Tell the supervisor to proceed until the designated reviewer responds." },
        { "id": "D", "text": "Decline the request, because it is outside your authority." }
      ],
      "correctOption": "B",
      "feedbackCorrect": "That's right. The designated reviewer decides on technical changes. Documenting and routing the request keeps it moving within your role.",
      "feedbackIncorrect": "Not quite. Document the request and send it to the designated reviewer, who decides on technical changes. You cannot approve the change, even temporarily. Declining respects that limit but leaves the supervisor without a next step.",
      "followUp": {
        "label": "In one sentence, why?",
        "sampleIntro": "Compare your reason with this one:",
        "sample": "I can document and route the request, but a technical change needs the designated reviewer's approval."
      }
    },
    {
      "id": 6,
      "type": "single_choice",
      "scenario": ["Two project teams need information from you by 11:00 a.m. for time-sensitive decisions. You can finish only one request by then."],
      "question": "What should you do?",
      "options": [
        { "id": "A", "text": "Finish one request, then explain the delay to the other team." },
        { "id": "B", "text": "Tell both teams you will do your best to meet the deadline." },
        { "id": "C", "text": "Tell both teams now and ask the project manager to set the order." },
        { "id": "D", "text": "Choose the more important request and tell the manager later today." }
      ],
      "correctOption": "C",
      "feedbackCorrect": "That's right. The project manager resolves competing priorities, and raising the conflict now gives everyone time to adjust.",
      "feedbackIncorrect": "Not quite. Tell both teams now and ask the project manager to set the order. You already know you will miss one deadline, so waiting or saying you will do your best leaves people without time to adjust."
    },
    {
      "id": 7,
      "type": "single_choice",
      "scenario": ["It is Monday. A calibration certificate is due Tuesday, but the supplier says it may not arrive until Wednesday afternoon. The project plan shows:"],
      "table": {
        "caption": "Project plan",
        "headers": ["Activity", "Planned", "Depends on"],
        "rows": [
          ["System test", "Wed, 9:00 a.m.", "Calibration certificate"],
          ["Client walkthrough", "Thu, 1:00 p.m.", "System test results"],
          ["Weekly photo log", "Fri, 3:00 p.m.", "No other activity"]
        ]
      },
      "question": "What could a late certificate affect?",
      "options": [
        { "id": "A", "text": "The system test only." },
        { "id": "B", "text": "The system test, the walkthrough and the photo log." },
        { "id": "C", "text": "Nothing, until the late delivery is confirmed." },
        { "id": "D", "text": "The system test and the client walkthrough." }
      ],
      "correctOption": "D",
      "feedbackCorrect": "That's right. The test needs the certificate, and the walkthrough needs the test results. The delay is not confirmed, but the risk is worth flagging now.",
      "feedbackIncorrect": "Not quite. A late certificate could affect the system test and the client walkthrough. The test needs the certificate, and the walkthrough needs the test results. The photo log does not depend on either. The delay is not confirmed, but the risk is worth flagging now."
    },
    {
      "id": 8,
      "type": "written",
      "scenario": [
        "It is 10:00 a.m. The final equipment inspection report is still pending. The site supervisor needs it to coordinate installation activities at an 11:00 a.m. planning meeting.",
        "You have contacted the quality coordinator, who expects to have an update at 11:30 a.m. but cannot confirm when the report will be final."
      ],
      "question": "Write a two- or three-sentence update to the site supervisor.",
      "to": "Site supervisor",
      "cc": "Project manager",
      "sampleIntro": "Thank you. Compare your update with this sample. Yours does not need to match it word for word.",
      "sampleResponse": "The final equipment inspection report is still pending, so I can't confirm completion before your 11:00 a.m. meeting, and installation activities that depend on it may be affected. The quality coordinator expects to have an update at 11:30 a.m. but can't confirm when the report will be final. Please decide at the meeting how to handle those activities; I'll update you both by 11:45 a.m.",
      "checklistIntro": "Check that your update:",
      "checklist": [
        "Says the report is pending and completion cannot be confirmed.",
        "Says what is uncertain and what could be affected.",
        "Says what you have done or will do.",
        "Names the decision needed and when you will follow up.",
        "Does not promise the report by 11:30 a.m. or say the inspection failed."
      ]
    }
  ]
};
