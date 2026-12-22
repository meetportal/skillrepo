import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Cursor, EASE, FONT, Grain, keys, P, snap, Statement, tween, Vignette, Wordmark } from "../kits/premium";
import {
  Address,
  Avatar,
  Chip,
  ComposeSheet,
  HealthCard,
  MailWindow,
  MessageView,
  PaperBackdrop,
  InkBand,
  PEOPLE,
  type RowData,
  RowList,
  SearchRow,
  SeamCaption,
  SUBJECT,
  Tabs,
  TitleRow,
  TOP_OF_TABS,
  TeamCard,
  type TeamRow,
  UI,
  type ViewCam,
} from "../kits/two-inboxes";
import { CAPTION_BREAKS, T, VO_AT, WORDS } from "./timing";

const TOP = { x: 40, y: 50, w: 1000, h: 845 };
const BOT = { x: 40, y: 1015, w: 1000 };
const PAY_Y = 690;
const STAGE = { x: 70, w: 940 };
const HEALTH_TOP = 440;
const TEAM_TOP = 420;
const STAGE_CAPTION_Y = 1268;

const hero = (key: string, greeting: string, at: number): RowData => ({
  key,
  who: PEOPLE.sam,
  subject: SUBJECT,
  snippet: `${greeting} quick one: how do new reps get onboarded on your team?`,
  time: "now",
  unread: true,
  hero: true,
  at,
});

const PRIYA_PRIMARY: RowData[] = [
  { key: "p1", who: PEOPLE.tomas, subject: "Territory plan draft", snippet: "Pushed the draft to the shared folder, have a look before Friday", time: "Tue" },
  { key: "p2", who: PEOPLE.people, subject: "Welcome lunch for the new reps", snippet: "We are booking the usual place, reply if you can make it", time: "Mon" },
  { key: "p3", who: PEOPLE.ana, subject: "Re: pricing deck", snippet: "Looks good, two small edits on the last slide", time: "Fri" },
];

const PRIYA_SPAM: RowData[] = [
  { key: "s1", who: PEOPLE.notice, subject: "Your mailbox is almost full", snippet: "Verify your details to keep receiving mail", time: "Mon" },
  { key: "s2", who: PEOPLE.prize, subject: "You have been selected", snippet: "Claim your reward before it expires", time: "Sun" },
];

const DANIEL_PRIMARY: RowData[] = [
  { key: "d1", who: PEOPLE.hana, subject: "Investor update draft", snippet: "Added the hiring section, can you check the tone?", time: "Tue" },
  { key: "d2", who: PEOPLE.oskar, subject: "Lease renewal", snippet: "The landlord sent over the new terms, mostly the same", time: "Mon" },
  { key: "d3", who: PEOPLE.ravi, subject: "Re: design review", snippet: "Moved it to after lunch so Mei can join", time: "Fri" },
  { key: "d4", who: PEOPLE.tomas, subject: "Intro: Kestrel and Linden", snippet: "You two should talk about the hiring plan", time: "Thu" },
];

const REPLY_SUBJECT = `Re: ${SUBJECT}`;

const SAM_INBOX: RowData[] = [
  { key: "r4", who: PEOPLE.priya, subject: REPLY_SUBJECT, snippet: "Can we talk next week?", time: "now", unread: true, hero: true, at: T.replies[2] },
  { key: "r3", who: PEOPLE.arjun, subject: REPLY_SUBJECT, snippet: "Interested, send details", time: "now", unread: true, hero: true, at: T.replies[1] },
  { key: "r2", who: PEOPLE.maya, subject: REPLY_SUBJECT, snippet: "Yes, happy to take a look", time: "now", unread: true, hero: true, at: T.replies[0] },
  { key: "r1", who: PEOPLE.daniel, subject: REPLY_SUBJECT, snippet: "Sure, Thursday works?", time: "now", unread: true },
  { key: "c1", who: PEOPLE.team, subject: "Weekly notes", snippet: "Shipped the new import flow, thanks everyone", time: "Mon" },
  { key: "c2", who: PEOPLE.hana, subject: "Intro: Linden and Willowrig", snippet: "Looping you both in, I think you should talk", time: "Fri" },
  { key: "c3", who: PEOPLE.tomas, subject: "Re: onboarding checklist", snippet: "Added the last two steps, have a look when you can", time: "Thu" },
  { key: "c4", who: PEOPLE.ana, subject: "Invoice for March design work", snippet: "Attached, no rush on this one", time: "Wed" },
  { key: "c5", who: PEOPLE.oskar, subject: "Coffee next week?", snippet: "I will be in town on Tuesday afternoon", time: "Tue" },
];

const TEAM: TeamRow[] = [
  { label: "Cold email", address: "sam@willowrig.co", initials: "C", amberAt: -1000, redAt: -1000, clearAt: 1e6, moved: { at: T.moved, address: "sam@trywillowrig.com" } },
  { label: "Billing", address: "billing@willowrig.co", initials: "B", amberAt: T.spread[0], redAt: T.spread[0] + 10, clearAt: T.clear[0] },
  { label: "Hiring", address: "hiring@willowrig.co", initials: "H", amberAt: T.spread[1], redAt: T.spread[1] + 10, clearAt: T.clear[1] },
  { label: "Support", address: "support@willowrig.co", initials: "S", amberAt: T.spread[2], redAt: T.spread[2] + 10, clearAt: T.clear[2] },
];

const ThreadReply: React.FC = () => (
  <div style={{ marginTop: 40, borderTop: `1px solid ${UI.hair}`, paddingTop: 34, display: "flex", gap: 24, fontFamily: FONT.ui }}>
    <Avatar initials={PEOPLE.daniel.initials} tint={PEOPLE.daniel.tint} size={86} />
    <div style={{ flex: 1 }}>
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 40, fontWeight: 660, letterSpacing: "-0.015em", flex: 1 }}>Daniel Okafor</div>
        <div style={{ fontSize: 36, color: P.inkSoft }}>now</div>
      </div>
      <div style={{ marginTop: 10, fontSize: 40, lineHeight: 1.35, color: P.ink }}>Sure, Thursday works?</div>
    </div>
  </div>
);

const SPAM_TAG = { text: "Spam", tone: "spamSolid" } as const;
const REPLIED_TAG = { text: "Replied", tone: "inboxSolid" } as const;

const StageCard: React.FC<{ top: number; zoom: number; children: React.ReactNode }> = ({ top, zoom, children }) => (
  <div style={{ position: "absolute", left: STAGE.x, top, width: STAGE.w }}>
    <div style={{ position: "relative", zoom, width: STAGE.w / zoom + 60, marginLeft: -30 }}>{children}</div>
  </div>
);

type Key = [number, number];
const cam = (f: number, s: Key[], x: Key[], y: Key[]): ViewCam => ({ s: keys(f, s), x: keys(f, x), y: keys(f, y) });

export const SameEmail: React.FC = () => {
  const f = useCurrentFrame();
  const opened = f >= T.open;
  const payoff = f >= T.cut;

  const topY = TOP.y - 1000 * tween(f, T.split, T.split + 22, EASE.in);
  const botY = payoff ? PAY_Y : BOT.y + 940 * tween(f, T.split, T.split + 24, EASE.in);
  const topH = TOP.h;

  const dim = keys(f, [
    [T.warn, 0],
    [T.warn + 30, 0.28],
    [T.domain - 12, 0.28],
    [T.domain + 8, 0.08],
  ]);

  const topCam = opened
    ? cam(
        f,
        [
          [T.open, 1.22],
          [T.fromMove, 1.24],
          [T.fromMove + 45, 1.55],
          [T.grow, 1.6],
        ],
        [
          [T.open, 0],
          [T.fromMove, 0],
          [T.fromMove + 45, 20],
          [T.grow, 22],
        ],
        [
          [T.open, 384],
          [T.fromMove, 392],
          [T.fromMove + 45, 4],
          [T.grow, 8],
        ],
      )
    : cam(
        f,
        [
          [0, 1],
          [T.open - 1, 1.018],
        ],
        [
          [0, 0],
          [T.open - 1, 6],
        ],
        [
          [0, 0],
          [T.open - 1, 4],
        ],
      );

  const botCam = payoff
    ? cam(
        f,
        [
          [T.cut, 1],
          [1155, 1.018],
        ],
        [
          [T.cut, 0],
          [1155, 8],
        ],
        [
          [T.cut, TOP_OF_TABS],
          [1155, TOP_OF_TABS + 4],
        ],
      )
    : opened
      ? cam(
          f,
          [
            [T.open, 1.22],
            [T.fromMove, 1.24],
            [T.fromMove + 45, 1.55],
            [T.grow, 1.6],
          ],
          [
            [T.open, 0],
            [T.fromMove, 0],
            [T.fromMove + 45, 20],
            [T.grow, 22],
          ],
          [
            [T.open, 564],
            [T.fromMove, 570],
            [T.fromMove + 45, 382],
            [T.grow, 386],
          ],
        )
      : cam(
          f,
          [
            [0, 1],
            [T.open - 1, 1.018],
          ],
          [
            [0, 0],
            [T.open - 1, 6],
          ],
          [
            [0, TOP_OF_TABS],
            [T.open - 1, TOP_OF_TABS + 4],
          ],
        );

  const topRows: RowData[] =
    f >= T.inSpam
      ? [{ ...hero("ht", "Hi Priya,", T.inSpam), hero: false, warn: "This message looks suspicious", label: SPAM_TAG, pulseAt: T.spamPulse }, ...PRIYA_SPAM]
      : [{ ...hero("ht", "Hi Priya,", T.sent), outAt: T.rowOut, label: SPAM_TAG }, ...PRIYA_PRIMARY];
  const botRows: RowData[] = [
    { key: "rep", who: PEOPLE.daniel, subject: REPLY_SUBJECT, snippet: "Sure, Thursday works?", time: "now", unread: true, hero: true, at: T.reply },
    { ...hero("hb", "Hi Daniel,", T.sent), label: REPLIED_TAG, pulseAt: T.replyPulse },
    ...DANIEL_PRIMARY,
  ];

  const gutter = tween(f, T.gutter, T.gutter + 16, EASE.inOut) * (1 - tween(f, T.tagOut, T.tagOut + 10));
  const tag = snap(f, T.noChanges);
  const tagOut = tween(f, T.tagOut, T.tagOut + 10);

  const seamY = (TOP.y + topH + botY) / 2;
  const onStage = f >= T.split + 8 && f < T.cut;
  const healthShift =
    f < T.grow ? (1 - tween(f, T.split + 6, T.split + 36, EASE.out)) * 1500 + tween(f, T.unsplit, T.unsplit + 18, EASE.in) * 1500 : (1 - tween(f, T.grow + 6, T.grow + 34, EASE.out)) * 1500;
  const teamShift = -(1 - tween(f, T.unsplit + 11, T.unsplit + 39, EASE.out)) * 1300 - tween(f, T.grow - 6, T.grow + 16, EASE.in) * 1300;
  const stage = keys(f, [
    [0, 1],
    [T.open - 1, 1.01],
    [T.open, 1],
    [T.cut - 1, 1.016],
    [T.cut, 1],
    [1155, 1.008],
  ]);

  const intro = 1 - tween(f, 54, 66, EASE.inOut);
  const topBack = opened ? tween(f, T.team, T.team + 14) : 0;

  return (
    <AbsoluteFill style={{ background: P.paper, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${stage})`, transformOrigin: "540px 900px" }}>
        <PaperBackdrop />
        {f >= T.brand && <Wordmark f={f} at={T.brand} x={70} y={150} width={210} />}

        {f >= T.split && f < T.cut && (f < T.unsplit + 19 || f >= T.grow) && (
          <StageCard top={HEALTH_TOP + healthShift} zoom={1.2}>
            <HealthCard f={f} at={T.split - 30} domain="trywillowrig.com" checks={[["SPF", T.checks[0]], ["DKIM", T.checks[1]], ["DMARC", T.checks[2]]]} toggleAt={T.toggle} curve={T.curve} paceAt={T.pace} healthyAt={T.healthy} setAt={T.setUp} curveH={150} />
          </StageCard>
        )}
        {f >= T.unsplit && f < T.grow + 17 && (
          <StageCard top={TEAM_TOP + teamShift} zoom={1.2}>
            <TeamCard f={f} at={T.team} domain="willowrig.co" rows={TEAM} shieldAt={T.shield} />
          </StageCard>
        )}

        {f < T.split + 24 && (
          <MailWindow
            x={TOP.x}
            y={topY}
            w={TOP.w}
            h={topH}
            cam={topCam}
            dim={dim}
            back={topBack}
            over={
              opened && f >= T.team ? (
                <>
                  <div style={{ position: "absolute", left: 0, right: 0, top: 232 }}>
                    <TeamCard f={f} at={T.team} domain="willowrig.co" rows={TEAM} shieldAt={T.shield} />
                  </div>
                </>
              ) : undefined
            }
          >
            {opened ? (
              <MessageView
                folder={{ text: "Spam", tone: "spam" }}
                warn="This message looks suspicious"
                greeting="Hi Priya,"
                to="to Priya Nair"
                gutter={gutter}
                from={<Address f={f} local="sam@" domain="willowrig.co" domainAt={T.domain} />}
              />
            ) : (
              <>
                <TitleRow />
                <SearchRow />
                <Tabs spam={tween(f, T.tabMove, T.tabMove + 12, EASE.inOut)} spamDot={f >= T.inSpam ? snap(f, T.inSpam) : 0} who={PEOPLE.priya} label="Priya" intro={intro} introName="Priya" />
                <RowList f={f} rows={topRows} warnAt={T.warn} />
              </>
            )}
          </MailWindow>
        )}

        {(f < T.split + 26 || payoff) && (
        <MailWindow
          x={BOT.x}
          y={botY}
          w={BOT.w}
          h={2000 - botY}
          cam={botCam}
          over={
            <>
              {opened && f >= T.noChanges && tagOut < 1 && (
                <div style={{ position: "absolute", right: 30, top: 26, opacity: Math.min(1, tag * 1.4) * (1 - tagOut), transform: `scale(${0.9 + 0.1 * tag})`, transformOrigin: "100% 0", boxShadow: "1px 3px 8px rgba(20,18,30,0.12)", borderRadius: 50, display: "flex" }}>
                  <Chip text="No changes" tone="inboxSolid" size={42} />
                </div>
              )}
            </>
          }
        >
          {payoff ? (
            <>
              <TitleRow />
              <SearchRow />
              <Tabs spam={0} who={PEOPLE.sam} label="trywillowrig.com" />
              <RowList f={f} rows={SAM_INBOX} />
            </>
          ) : opened ? (
            <MessageView
              folder={{ text: "Primary", tone: "inbox" }}
              greeting="Hi Daniel,"
              to="to Daniel Okafor"
              gutter={gutter}
              from={<Address f={f} local="sam@" insert="try" domain="willowrig.com" markAt={T.mark} />}
              extra={<ThreadReply />}
            />
          ) : (
            <>
              <TitleRow />
              <SearchRow />
              <Tabs spam={0} who={PEOPLE.daniel} label="Daniel" intro={intro} introName="Daniel" />
              <RowList f={f} rows={botRows} />
            </>
          )}
        </MailWindow>
        )}

        {opened && gutter > 0 && (
          <div style={{ position: "absolute", left: 54, top: TOP.y + topH, height: botY - TOP.y - topH, width: 6, borderRadius: 6, background: P.inbox, opacity: 0.75, transformOrigin: "50% 0", transform: `scaleY(${gutter})` }} />
        )}

        {f < T.bandEnd && (
          <InkBand y={852} h={184}>
            {f < T.list && <Statement f={f} lines={["Same email."]} at={-6} x={84} y={25} size={126} color="#F4EFE6" />}
            {f >= T.list && f < T.minute && <Statement f={f} lines={["Same list."]} at={T.list - 7} x={84} y={25} size={126} color="#F4EFE6" />}
            {f >= T.minute && <Statement f={f} lines={["Same minute."]} at={T.minute - 7} x={84} y={25} size={126} color="#F4EFE6" />}
          </InkBand>
        )}

        <SeamCaption f={f} words={WORDS} voAt={VO_AT} y={onStage ? STAGE_CAPTION_Y : seamY} breaks={CAPTION_BREAKS} hide={(k) => k < T.bandEnd || k >= T.start} />

        {f < 12 && <ComposeSheet f={f} out={tween(f, 1, 11, EASE.in)} />}
        {f < 14 && (
          <div style={{ opacity: 1 - tween(f, 5, 13) }}>
            <Cursor f={f} path={[{ at: 0, x: 884, y: 936, click: true }, { at: 14, x: 930, y: 1010 }]} />
          </div>
        )}

        {f >= T.cut && f < T.pay - 1 && <Statement f={f} lines={["Start free."]} at={T.cut - 7} y={282} size={132} />}
        {f >= T.pay - 1 && <Statement f={f} lines={["Pay once", "it *works.*"]} at={T.pay - 7} y={276} size={124} />}
        {f >= T.cut + 4 && (
          <div style={{ position: "absolute", left: 76, top: f >= T.pay - 1 ? 566 : 438, fontFamily: FONT.display, fontWeight: 600, fontSize: 52, letterSpacing: "-0.03em", color: P.ink, opacity: tween(f, T.cut + 4, T.cut + 14) }}>
            <span style={{ borderBottom: `4px solid ${P.ink}`, paddingBottom: 2 }}>mailinfra.co</span>
          </div>
        )}

      </AbsoluteFill>

      <Vignette strength={0.12} />
      <Grain f={f} opacity={0.15} />
    </AbsoluteFill>
  );
};
