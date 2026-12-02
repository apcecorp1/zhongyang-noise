const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../contact-tracking.js'), 'utf8');

function setup(config = {adsId: 'AW-123456', phoneLabel: 'phone_label', lineLabel: 'line_label'}) {
  const navigation = [], timers = [], scripts = [];
  let listener;
  const window = { ZY_CONTACT_TRACKING: config,
    location: {href: 'https://www.how-big-123.com/contact.html', assign: href => navigation.push(href)},
    setTimeout: fn => timers.push(fn)};
  const document = {head: {appendChild: tag => scripts.push(tag)},
    querySelector: () => null, createElement: () => ({}),
    addEventListener: (name, fn) => { if (name === 'click') listener = fn; }};
  const context = vm.createContext({window, document, URL, Date});
  vm.runInContext(source, context);
  function link(href, target = '') {return {getAttribute: key => ({href, target})[key] || null};}
  function click(anchor, modifiers = {}) {
    const event = {button: 0, cancelable: true, defaultPrevented: false,
      target: {closest: () => anchor}, preventDefault() {this.defaultPrevented = true;}, ...modifiers};
    if (listener) listener(event);
    return event;
  }
  function conversions() {return Array.from(window.dataLayer || [], v => Array.from(v)).filter(v => v[0] === 'event');}
  return {window, document, scripts, navigation, timers, context, link, click, conversions};
}

test('unfinished configuration does not load Google or block a telephone link', () => {
  const s = setup({});
  assert.equal(s.click(s.link('tel:0983057746')).defaultPrevented, false);
  assert.equal(s.scripts.length, 0);
  assert.equal(s.conversions().length, 0);
});
test('telephone and LINE use distinct Ads conversion labels', () => {
  const s = setup();
  s.click(s.link('tel:0983057746'));
  s.click(s.link('https://line.me/ti/p/ar8gqmHClT', '_blank'));
  assert.deepEqual(s.conversions().map(v => v[2].send_to), ['AW-123456/phone_label', 'AW-123456/line_label']);
});
test('blocked or slow Google never prevents dialing; callback cannot navigate twice', () => {
  const s = setup();
  assert.equal(s.click(s.link('tel:0983057746')).defaultPrevented, true);
  assert.deepEqual(s.navigation, []);
  s.timers[0]();
  s.conversions()[0][2].event_callback();
  assert.deepEqual(s.navigation, ['tel:0983057746']);
});
test('new-tab and modified LINE clicks keep native navigation', () => {
  const s = setup();
  assert.equal(s.click(s.link('https://line.me/ti/p/ar8gqmHClT', '_blank')).defaultPrevented, false);
  assert.equal(s.click(s.link('https://lin.ee/example'), {ctrlKey: true}).defaultPrevented, false);
  assert.equal(s.timers.length, 0);
});
test('internal pages, email links, and lookalike LINE domains are not conversions', () => {
  const s = setup();
  for (const href of ['/contact.html', 'mailto:apce.corp@gmail.com', 'https://line.me.evil.example/']) s.click(s.link(href));
  assert.equal(s.conversions().length, 0);
});
test('repeated script installation and a rapid repeated click do not duplicate conversions', () => {
  const s = setup();
  vm.runInContext(source, s.context);
  const anchor = s.link('tel:0983057746');
  s.click(anchor); s.click(anchor);
  assert.equal(s.scripts.length, 1);
  assert.equal(s.conversions().length, 1);
});
