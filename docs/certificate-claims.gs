// Google Apps Script: labels Advent 2026 certificate claims in the hello@univia.help inbox
// and flags repeats, so one person gets one free year. No server; runs in Eric's Google account.
//
// Setup (once): script.google.com > New project > paste this file > Run `install` > allow Gmail access.
// It then checks new claims every 10 minutes. Run `reset` to forget every sender and ID.
//
// Labels it applies:
//   Advent cert/First      first claim from this sender: honor it
//   Advent cert/Duplicate  this sender already claimed, or this ID was already sent by someone else (starred)
//   Advent cert/Preview    the all-zero preview ID: never valid
//
// It reads the ID from the subject the site fills in ("Advent 2026 certificate · <site> · <id>"),
// or from the body when a visitor wrote their own subject.

const QUERY = 'subject:"Advent 2026 certificate" newer_than:60d -label:advent-cert-checked';
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const PREVIEW_ID = '00000000-0000-4000-8000-000000000000';

function label(name) {
  return GmailApp.getUserLabelByName(name) || GmailApp.createLabel(name);
}

/** jane.doe+advent@gmail.com and janedoe@gmail.com are the same inbox. */
function normalize(from) {
  const match = from.match(/<([^>]+)>/);
  let [user, domain] = (match ? match[1] : from).trim().toLowerCase().split('@');
  user = user.split('+')[0];
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    user = user.replace(/\./g, '');
    domain = 'gmail.com';
  }
  return `${user}@${domain}`;
}

function checkClaims() {
  const props = PropertiesService.getScriptProperties();
  const labels = {
    first: label('Advent cert/First'),
    duplicate: label('Advent cert/Duplicate'),
    preview: label('Advent cert/Preview'),
    checked: label('advent-cert-checked'),
  };

  for (const thread of GmailApp.search(QUERY, 0, 100).reverse()) {
    const message = thread.getMessages()[0];
    const sender = normalize(message.getFrom());
    const idMatch = message.getSubject().match(UUID) || message.getPlainBody().match(UUID);
    const id = idMatch ? idMatch[0].toLowerCase() : '';

    if (id === PREVIEW_ID) {
      thread.addLabel(labels.preview);
    } else {
      const senderKey = `sender:${sender}`;
      const idKey = `id:${id}`;
      const repeatSender = props.getProperty(senderKey);
      const idOwner = id ? props.getProperty(idKey) : null;
      if (repeatSender || (idOwner && idOwner !== sender)) {
        thread.addLabel(labels.duplicate);
        message.star();
      } else {
        thread.addLabel(labels.first);
        props.setProperty(senderKey, id || 'no-id');
        if (id) props.setProperty(idKey, sender);
      }
    }
    thread.addLabel(labels.checked);
  }
}

function install() {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('checkClaims').timeBased().everyMinutes(10).create();
  checkClaims();
}

function reset() {
  PropertiesService.getScriptProperties().deleteAllProperties();
}
