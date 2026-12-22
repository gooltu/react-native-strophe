import { DOMParser } from 'xmldom';
import { Strophe } from '../src/index';

const OWN = 'alice@example.com/phone';

function parse(xml) {
  return new DOMParser().parseFromString(xml, 'text/xml').documentElement;
}

function push(itemXml, attrs = '') {
  return parse(
    `<iq type="set" id="push1" ${attrs}>` +
      `<query xmlns="jabber:iq:roster">${itemXml}</query>` +
    '</iq>'
  );
}

function makeConnection() {
  const conn = new Strophe.Connection('ws://localhost:5280/ws-xmpp');
  conn.jid = OWN;
  conn.sent = [];
  conn.send = (stanza) => {
    conn.sent.push(stanza.tree ? stanza.tree() : stanza);
  };
  return conn;
}

describe('roster plugin', () => {
  let conn;
  beforeEach(() => {
    conn = makeConnection();
  });

  test('init sets items and ver on the plugin', () => {
    expect(conn.roster.items).toEqual([]);
    expect(conn.roster.ver).toBeNull();
  });

  test('a remove push before any get() does not throw and is answered', () => {
    expect(() =>
      conn.roster._onReceiveIQ(push('<item jid="bob@example.com" subscription="remove"/>'))
    ).not.toThrow();
    expect(conn.roster.items).toEqual([]);
    expect(conn.sent).toHaveLength(1);
    expect(conn.sent[0].getAttribute('type')).toBe('result');
    expect(conn.sent[0].getAttribute('id')).toBe('push1');
    expect(conn.sent[0].childNodes.length).toBe(0);
  });

  test('add, update and remove pushes update items', () => {
    const r = conn.roster;
    const cb = jest.fn();
    r.registerCallback(cb);

    r._onReceiveIQ(push(
      '<item jid="bob@example.com" name="Bob" subscription="none" ask="subscribe">' +
        '<group>Friends</group></item>'
    ));
    expect(r.items).toHaveLength(1);
    expect(r.findItem('bob@example.com')).toMatchObject({
      name: 'Bob', subscription: 'none', ask: 'subscribe', groups: ['Friends'],
    });

    r._onReceiveIQ(push('<item jid="bob@example.com" name="Robert" subscription="both"/>'));
    expect(r.items).toHaveLength(1);
    expect(r.findItem('bob@example.com')).toMatchObject({
      name: 'Robert', subscription: 'both', groups: [],
    });
    expect(cb.mock.calls[1][2]).toMatchObject({ name: 'Bob', subscription: 'none' });

    r._onReceiveIQ(push('<item jid="bob@example.com" subscription="remove"/>'));
    expect(r.items).toEqual([]);
    expect(r.findItem('bob@example.com')).toBe(false);
    expect(cb.mock.calls[2][1]).toEqual({ jid: 'bob@example.com', subscription: 'remove' });

    // one empty result per push
    expect(conn.sent).toHaveLength(3);
    conn.sent.forEach((s) => expect(s.getAttribute('type')).toBe('result'));
  });

  test.each([
    ['no from', ''],
    ['own bare JID', 'from="alice@example.com"'],
    ['own full JID', `from="${OWN}"`],
    ['own account, other resource', 'from="alice@example.com/laptop"'],
    ['own account, different case', 'from="Alice@Example.COM"'],
  ])('accepts a push with %s', (_label, attrs) => {
    conn.roster._onReceiveIQ(push('<item jid="bob@example.com" subscription="both"/>', attrs));
    expect(conn.roster.items).toHaveLength(1);
    expect(conn.sent).toHaveLength(1);
  });

  test.each([
    ['another account', 'from="mallory@example.com"'],
    ['another account with a resource', 'from="mallory@example.com/phone"'],
    ['the server domain', 'from="example.com"'],
    ['another server', 'from="alice@evil.example"'],
  ])('ignores and does not answer a push from %s', (_label, attrs) => {
    const ret = conn.roster._onReceiveIQ(
      push('<item jid="bob@example.com" subscription="both"/>', attrs)
    );
    expect(ret).toBe(true); // handler stays registered
    expect(conn.roster.items).toEqual([]);
    expect(conn.sent).toHaveLength(0);
  });

  test('roster error with no callback does not throw', () => {
    expect(() => conn.roster._onReceiveRosterError(undefined, null)).not.toThrow();
  });
});
