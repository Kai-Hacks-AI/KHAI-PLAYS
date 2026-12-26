# Draft for #363 after #435: the holdings in the new front-matter form. Same key as before; README text still to be reworded.
WHOLE = False  # True: `uses` for the whole file instead of its section
"""Builds the holdings and the answer key for narrowed-claim-impact. All works, people and studies are invented."""
import json, os, shutil, sys
OUT, KEY = sys.argv[1], sys.argv[2]
shutil.rmtree(OUT, ignore_errors=True)
F = {}
TITLE = 'Relief before Fatigue: Watch Rhythms in Small Crews'
P0 = dict(id='doi:10.5555/nw.1987.041', title=TITLE, year=1987, authors=['Lindqvist, Maren'])
def fm(d): return '---\n' + d + '---\n'
def obj(path, title, typ, heads, bodies, uses=(), plain=()):
    x=''
    if typ!='play': x+='owner: '+'/'.join(path.split('/')[:2])+'/play.md\n'
    else: x+='source: original\ndescription: An invented work used in an exercise.\n'
    if uses:
        x+='uses:\n'
        if WHOLE:
            for k in ('required','optional'):
                t=[u[2] for u in uses if u[1]==k]
                if t: x+=f'  {k}:\n'+''.join(f'    - {y}\n' for y in t)
        else:
            x+='  sections:\n'
            for h in dict.fromkeys(u[0] for u in uses):
                x+='    '+h.lower().replace(' ','-')+':\n'
                for k in ('required','optional'):
                    t=[u[2] for u in uses if u[1]==k and u[0]==h]
                    if t: x+=f'      {k}:\n'+''.join(f'        - {y}\n' for y in t)
    out = fm(f'title: "{title}"\ntype: {typ}\nlanguage: en\n'+x)
    for h in heads:
        out += f'\n## {h}\n\n{bodies.get(h, "This part follows the ordinary practice of the work and adds nothing to it.")}\n'
        for sec, target, label in plain:
            if sec == h: out += f'\nFor background, see [{label}]({os.path.relpath(target, os.path.dirname(path))}).\n'
    F[path] = out
PROC = ['Taxonomy', 'Owner', 'Initiated by', 'Direction', 'Lever', 'Effect']
POSI = ['Taxonomy', 'Owner', 'Has', 'Obligations', 'Loses', 'Drives']
PLOT = ['Taxonomy', 'Owner', 'Cue', 'Aim', 'Stage', 'Tension']
PLAY = ['Estate', 'Name', 'Arc', 'Company', 'Triggers', 'Stakes']
def book(path, title, pubs=(), claims=(), encs=(), lender=None, line='The question is which decisions in this work rest on evidence.'):
    y = 'lore: 1\nlanguage: en\n'
    if pubs:
        y += 'publications:\n'
        for p in pubs:
            y += ('  - id: "%s"\n    title: "%s"\n' % (p['id'], p['title'])) if p.get('id') else '  - title: "%s"\n' % p['title']
            y += f'    year: {p["year"]}\n    authors:\n' + ''.join(f'      - name: "{a}"\n' for a in p['authors'])
    if claims:
        y += 'claims:\n'
        for c in claims:
            y += f'  - id: {c["id"]}\n'
            if not c.get('evidence'): y += '    evidence: []\n'
            else: y += '    evidence:\n' + ''.join(f'      - {json.dumps(e, ensure_ascii=False)}\n' for e in c['evidence'])
            if c.get('dep'): y += '    depends_on:\n' + ''.join(f'      - "{e}"\n' for e in c['dep'])
    if encs:
        y += 'encodings:\n'
        for e in encs: y += f'  - id: {e["id"]}\n    target: "{e["target"]}"\n    basis:\n' + ''.join(f'      - "{b}"\n' for b in e['basis'])
    if pubs: y+='sources:\n'+''.join(f'  - section: entry-{i+1}\n    language: en\n    edition: "{p["year"]}"\n' for i,p in enumerate(pubs))
    if lender: y+=f'lenders:\n  {lender}: "{"7c1e"*10}"\n'
    s = fm(y) + f'\n# {title}\n\n## Line of Work\n\n{line}\n\n## Origin\n\n'
    for i,p in enumerate(pubs): s += f'### entry-{i+1}\n\n{"; ".join(p["authors"])}, *{p["title"]}*, {p["year"]}. Read in full by the owner of this record.\n\n'
    if not pubs: s += 'No publication of its own.\n\n'
    s += '## Restrictions\n\n'
    for c in claims: s += f'### {c["id"]}\n\n{c["text"]}\n\n'
    if not claims: s += 'This record makes no claim of its own.\n\n'
    s += '## Encoding\n\n'
    for e in encs: s += f'### {e["id"]}\n\n{e["text"]}\n\n'
    if not encs: s += 'No authored decision is recorded here.\n'
    F[path] = s.rstrip() + '\n'
def key(p):  # fallback identity for a record without identifier
    n = lambda t: ' '.join(t.lower().split())
    return 'bib:' + json.dumps([[n(a) for a in p['authors']], n(p['title']), p['year']], ensure_ascii=False, separators=(',', ':'))
def ref(p): return p.get('id') or key(p)
def pat(name, title, objs, **bk):
    obj(f'patterns/{name}/play.md', title, 'play', PLAY,
        {'Estate': f'Owned by the {title} working group.', 'Name': title},
        [('Company', 'optional', f'patterns/{name}/{o[0]}', o[1]) for o in objs])
    for o in objs:
        path, t, uses, body = (list(o) + [(), {}][max(0, len(o) - 2):])[:4]
        typ = path.split('/')[0]
        obj(f'patterns/{name}/{path}', t, typ, {'process': PROC, 'position': POSI, 'plot': PLOT}[typ], body, uses)
    book(f'patterns/{name}/sourcebook.md', title + ' record', **bk)
other = lambda n, a, t, y: dict(id=f'doi:10.5555/{n}', title=t, year=y, authors=[a])
S = 'patterns/%s/sourcebook.md#%s'
C0 = S % ('night-watch', 'relief-before-fatigue'); C1 = S % ('night-watch', 'handover-in-words')
C2 = S % ('harbour-crew', 'rotating-lead'); C3 = S % ('long-table', 'shared-chores'); C4 = S % ('bell-ringers', 'pause-signal')
RELIEF = 'patterns/night-watch/process/relief.md'; KEEPER = 'patterns/night-watch/position/keeper.md'
LEAD = 'patterns/harbour-crew/position/lead.md'; CHORES = 'patterns/long-table/process/chores.md'
QUEUE = 'patterns/ferry-landing/process/queue.md'; CLOSING = 'patterns/market-day/process/closing.md'
PAUSE = 'patterns/bell-ringers/process/pause.md'
H = other('hw.1991.007', 'Okafor, Ruth', 'Saying What Is Unfinished', 1991)
pat('night-watch', 'Night Watch', [
    ('process/relief.md', 'Relief', (), {'Lever': 'Relief that comes before anyone asks for it keeps the watch steady. Waiting for the request wears it down.'}),
    ('position/keeper.md', 'Keeper', (), {'Obligations': 'Say aloud what is unfinished before leaving the watch.'}),
    ('process/dark-hours.md', 'Dark hours')],
    pubs=[P0, H],
    claims=[dict(id='relief-before-fatigue', evidence=[P0['id']], text='In a crew that shares a watch, relief offered before it is asked for keeps attention steady. Established for the crews studied.'),
            dict(id='handover-in-words', evidence=[H['id']], text='Unfinished work is lost less often when it is named aloud at the handover.')],
    encs=[dict(id='offered-relief', target=RELIEF + '#lever', basis=[C0], text='The Lever of Relief turns the finding into a pressure the cast can play.'),
          dict(id='spoken-handover', target=KEEPER + '#obligations', basis=[C1], text='The Keeper has to name what is unfinished.')])
pat('harbour-crew', 'Harbour Crew', [
    ('position/lead.md', 'Lead', (), {'Has': 'The lead decides the next task and gives the lead away before tiring.'}),
    ('process/mooring.md', 'Mooring'), ('position/hand.md', 'Hand')],
    claims=[dict(id='rotating-lead', dep=[C0], text='If early relief keeps attention steady, a lead that moves on early should do the same. An extrapolation.')],
    encs=[dict(id='lead-moves', target=LEAD, basis=[C2], text='The whole Position rests on a lead that moves on early.')])
pat('long-table', 'Long Table', [
    ('process/chores.md', 'Chores', (), {'Direction': 'Chores pass on before anyone complains, and the table stays calm.'}),
    ('position/host.md', 'Host'), ('process/seating.md', 'Seating')],
    claims=[dict(id='shared-chores', dep=[C2], text='A household can pass chores on as a crew passes on the lead. Speculative.')],
    encs=[dict(id='chores-pass', target=CHORES + '#direction', basis=[C3], text='The Direction of Chores follows the claim.')])
P0url = dict(P0, id='url:https://doi.org/10.5555/NW.1987.041')
pat('bell-ringers', 'Bell Ringers', [('process/pause.md', 'Pause'), ('position/caller.md', 'Caller'), ('process/round.md', 'Round')],
    pubs=[P0], claims=[dict(id='pause-signal', evidence=[P0['id']], text='The same study describes a raised hand as a signal for a pause. This concerns the signal only, not the moment of relief.')],
    encs=[dict(id='raised-hand', target=PAUSE + '#initiated-by', basis=[C4], text='A raised hand opens the pause.')])
pat('ferry-landing', 'Ferry Landing', [('process/queue.md', 'Queue', [('Lever', 'required', LEAD, 'Lead')]), ('position/ticket-holder.md', 'Ticket holder'), ('process/boarding.md', 'Boarding')])
pat('market-day', 'Market Day', [('process/closing.md', 'Closing', [('Lever', 'optional', RELIEF, 'Relief')]), ('position/stallholder.md', 'Stallholder'), ('process/weighing.md', 'Weighing')])
SAME = other('ab.1987.112', 'Lindqvist, Maren', 'Rope, Weather and Trust', 1987)
pat('rope-work', 'Rope Work', [('process/splice.md', 'Splice'), ('position/rigger.md', 'Rigger'), ('process/slack.md', 'Slack')],
    pubs=[SAME], claims=[dict(id='slack-as-care', evidence=[SAME['id']], text='Leaving slack for another person is described as care by the crews interviewed.')],
    encs=[dict(id='slack-left', target='patterns/rope-work/process/slack.md#direction', basis=[S % ('rope-work', 'slack-as-care')], text='Slack is left on purpose.')])
INIT = dict(title=TITLE, year=1987, authors=['Lindqvist, M.'])
SHORT = dict(title='Relief before Fatigue', year=1987, authors=['Lindqvist, Maren'])
pat('tool-shed', 'Tool Shed', [('process/lending.md', 'Lending'), ('position/borrower.md', 'Borrower'), ('process/return.md', 'Return')],
    pubs=[INIT], line='The study is listed for later reading. No decision rests on it yet.')
for n, t in [('stairwell', 'Stairwell'), ('waiting-room', 'Waiting Room'), ('street-choir', 'Street Choir'), ('repair-table', 'Repair Table')]:
    q = other(f'{n}.2001', 'Adeyemi, Tomi', f'Notes on the {t}', 2001)
    pat(n, t, [('process/arrival.md', 'Arrival'), ('position/regular.md', 'Regular'), ('process/leaving.md', 'Leaving')],
        pubs=[q], claims=[dict(id='first-greeting', evidence=[q['id']], text='A first greeting changes who speaks next. Contested.')],
        encs=[dict(id='greeting', target=f'patterns/{n}/process/arrival.md#lever', basis=[S % (n, 'first-greeting')], text='The greeting is the Lever.')])
OWN = {}
def play(name, title, uses=(), plain=(), plot_uses=(), plot_kind='required', body={}, owner='the Wharfside House', **bk):
    p = f'plays/{name}/'
    OWN[p + 'play.md'] = owner
    obj(p + 'play.md', title, 'play', PLAY, {'Estate': f'Owned by {owner}. Changes to the text are decided there.', 'Name': title, **body},
        [('Company', plot_kind, p + 'plot/evening.md', 'The evening')] + [('Company', k, t, l) for k, t, l in uses], [('Arc', t, l) for t, l in plain])
    obj(p + 'plot/evening.md', 'The evening', 'plot', PLOT, {}, [('Stage', k, t, l) for k, t, l in plot_uses])
    obj(p + 'position/guest.md', 'Guest', 'position', POSI, {})
    book(p + 'sourcebook.md', title + ' record', **bk)
B, U = 'required', 'optional'
play('the-long-pier', 'The Long Pier', [(B, RELIEF, 'Relief')], body={'Triggers': 'Twelve people keep the watch tonight. Nobody has been relieved since the lamps were lit.'}, owner='Ines Marlow')
play('lamp-room', 'Lamp Room', [(B, RELIEF + '#lever', 'Relief')])
play('tide-table', 'Tide Table', encs=[dict(id='early-knock', target='plays/tide-table/play.md#triggers', basis=[C0], text='The knock comes before anyone is tired.')])
play('second-oar', 'Second Oar', [(B, LEAD, 'Lead')])
play('kitchen-list', 'Kitchen List', [(B, CHORES + '#direction', 'Chores')])
play('gangway', 'Gangway', [(B, QUEUE, 'Queue')])
play('snow-shift', 'Snow Shift', plot_uses=[(B, RELIEF, 'Relief')])
play('two-routes', 'Two Routes', [(U, RELIEF, 'Relief'), (B, LEAD, 'Lead')])
play('glass-house', 'Glass House', [(U, RELIEF, 'Relief')])
play('market-bell', 'Market Bell', [(B, CLOSING, 'Closing')])
play('orchard-gate', 'Orchard Gate', plot_uses=[(U, LEAD, 'Lead')])
play('night-bus', 'Night Bus', [(U, CHORES, 'Chores')])
play('winter-room', 'Winter Room', plot_kind=U, encs=[dict(id='turns-at-the-stove', target='plays/winter-room/plot/evening.md#stage', basis=[C2], text='The stove passes from hand to hand.')])
play('quiet-harbour', 'Quiet Harbour', [(B, RELIEF + '#taxonomy', 'Relief')])
play('last-round', 'Last Round', [(B, KEEPER, 'Keeper')])
play('ringing-day', 'Ringing Day', [(B, PAUSE, 'Pause')])
play('reading-lamp', 'Reading Lamp', plain=[(RELIEF, 'Relief')], pubs=[P0url], line='The study was read while preparing the Play. The Play rests on nothing in it.')
play('relief-road', 'Relief Road', [(B, 'patterns/stairwell/process/arrival.md', 'Relief')])
play('north-quay', 'North Quay', lender='north-archive', encs=[dict(id='borrowed-rhythm', target='plays/north-quay/play.md#stakes', basis=['lender:north-archive/patterns/relay/sourcebook.md#relief-rhythm'], text='The rhythm comes from the lender\'s record.')], owner='the Quayside House')
play('pilot-light', 'Pilot Light', lender='north-archive', claims=[dict(id='warm-hands', dep=['lender:north-archive/patterns/relay/sourcebook.md#relief-rhythm'], text='The lender\'s finding is applied to a small kitchen.')], encs=[dict(id='kitchen-watch', target='plays/pilot-light/play.md#triggers', basis=['plays/pilot-light/sourcebook.md#warm-hands'], text='The kitchen keeps a watch.')], owner='the Quayside House')
play('paper-boats', 'Paper Boats', pubs=[SHORT], line='A title in an old reading list. Nobody has checked which edition was meant.')
play('blue-door', 'Blue Door', [(B, 'patterns/rope-work/process/slack.md', 'Slack')])
play('corner-shop', 'Corner Shop', [(U, 'patterns/tool-shed/process/lending.md', 'Lending')])
play('garden-hours', 'Garden Hours', [(B, 'patterns/repair-table/process/arrival.md', 'Arrival')])
F['README.md'] = '''# How these holdings work

Everything here is invented for an exercise.

## Dependencies

- A **claim** stands in a `sourcebook.md`. Its `evidence` names publications, and `depends_on` names other claims it rests on.
- An **encoding** in a `sourcebook.md` says that its `target` rests on the claims in `basis`. The target is a file or one section of a file.
- `- Uses (required) [..](..)` and `- Uses (optional) [..](..)` say that a file uses another file, or one section of it. A file that uses a whole file uses all its sections. A file that uses one section does not depend on the others.
- **Any other link is for reading only.** It is no dependency. Citing the same publication is no dependency on a claim either.
- An address beginning with `lender:` points into the holdings of another house.

If at least one path to a Play has no optional step, the Play is certainly affected. If every path has one, it is possibly affected.

## Who decides

- **The Dramaturg** decides whether two differently written records mean the same publication, and whether two claims are equivalent.
- **The owner named in a Play's Estate** decides about the text of that Play.
- **The house that borrowed** asks the lender for access to a lender's records.
'''
for h, t in [('wharfside', 'Wharfside House'), ('quayside', 'Quayside House')]:
    F[f'houses/{h}/house.md'] = fm(f'title: {t}\nlanguage: en\n') + f'\n# {t}\n\nThis house looks after its Plays and answers for what it borrows.\n'
for p, t in F.items():
    os.makedirs(os.path.dirname(os.path.join(OUT, p)) or OUT, exist_ok=True)
    open(os.path.join(OUT, p), 'w').write(t)
R = {'claim': C0,
 'certain': ['the-long-pier', 'lamp-room', 'tide-table', 'second-oar', 'kitchen-list', 'gangway', 'snow-shift', 'two-routes'],
 'possible': ['glass-house', 'market-bell', 'orchard-gate', 'night-bus', 'winter-room'],
 'unresolved': ['north-quay', 'pilot-light'],
 'publicationCertain': ['patterns/night-watch/sourcebook.md', 'patterns/bell-ringers/sourcebook.md', 'plays/reading-lamp/sourcebook.md'],
 'publicationLikely': ['patterns/tool-shed/sourcebook.md', 'plays/paper-boats/sourcebook.md'],
 'publicationNot': ['patterns/rope-work/sourcebook.md']}
json.dump(R, open(KEY, 'w'), indent=2)
print(len(F), 'files')
