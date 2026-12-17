// Atlas credits dialog. The element and its words come from shared/credits/
// (copied to ./credits/ by sync); this file only picks the Atlas copy.
import { defineCreditsDialog } from "./credits/element.js";
import { creditsFor } from "./credits/content.js";

defineCreditsDialog();
document.querySelector("credits-dialog").content = creditsFor("bento");
