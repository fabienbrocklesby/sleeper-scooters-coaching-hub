import { J as head, y as escape_html, j as attr, a8 as stringify } from "../../../../chunks/renderer.js";
import "@sveltejs/kit/internal";
import "../../../../chunks/exports.js";
import "../../../../chunks/utils.js";
import "@sveltejs/kit/internal/server";
import "../../../../chunks/root.js";
import "../../../../chunks/state.svelte.js";
import { p as page } from "../../../../chunks/index2.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { data, form } = $$props;
    head("1uetsnd", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Friend Group Request — Sleeper Coaching</title>`);
      });
    });
    $$renderer2.push(`<div class="request-page svelte-1uetsnd">`);
    if (data.error || !data.request) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="not-found svelte-1uetsnd"><h1 class="svelte-1uetsnd">Request not found</h1> <p class="svelte-1uetsnd">This link may have expired or the request no longer exists.</p> <a href="/" class="btn btn-ghost">Browse coaches</a></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      const req = data.request;
      const d = /* @__PURE__ */ new Date(req.preferredDate + "T12:00:00");
      const dateStr = d.toLocaleDateString("en-NZ", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
      });
      const [h] = req.preferredTime.split(":").map(Number);
      const endTime = `${String(h + 1).padStart(2, "0")}:00`;
      $$renderer2.push(`<div class="request-hero svelte-1uetsnd"><div class="back-nav svelte-1uetsnd"><a href="/" class="back-link svelte-1uetsnd">← All coaches</a></div> <h1 class="svelte-1uetsnd">Friend Group Request</h1> <div class="request-meta svelte-1uetsnd"><span class="coach-name svelte-1uetsnd">${escape_html(req.coachName)}</span> `);
      if (req.skateparkName) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<span class="park-name svelte-1uetsnd">${escape_html(req.skateparkName)}</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
        $$renderer2.push(`<span class="park-name svelte-1uetsnd">${escape_html(req.city)}</span>`);
      }
      $$renderer2.push(`<!--]--> <span class="datetime svelte-1uetsnd">${escape_html(dateStr)}, ${escape_html(req.preferredTime)} – ${escape_html(endTime)}</span></div> <div class="status-bar svelte-1uetsnd">`);
      if (req.status === "pending") {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<div class="signup-count svelte-1uetsnd"><span class="count-number svelte-1uetsnd">${escape_html(req.signupCount)}</span> of <span class="count-number svelte-1uetsnd">${escape_html(req.minParticipants)}</span> minimum spots filled</div> <div class="status-label pending svelte-1uetsnd">Waiting for signups</div>`);
      } else if (req.status === "approved") {
        $$renderer2.push("<!--[1-->");
        $$renderer2.push(`<div class="status-label approved svelte-1uetsnd">Session approved!</div>`);
      } else {
        $$renderer2.push("<!--[-1-->");
        $$renderer2.push(`<div class="status-label rejected svelte-1uetsnd">Request not accepted</div>`);
      }
      $$renderer2.push(`<!--]--></div></div> `);
      if (req.status === "approved" && req.groupLessonId) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<div class="approved-panel svelte-1uetsnd"><h2 class="svelte-1uetsnd">Great news — this session is on!</h2> <p class="svelte-1uetsnd">The coach has approved this friend group session. Head to the coach's page to book your spot.</p> <a${attr("href", `/coaches/${stringify(req.coachId)}`)} class="btn btn-primary">Book your spot</a></div>`);
      } else if (req.status === "rejected") {
        $$renderer2.push("<!--[1-->");
        $$renderer2.push(`<div class="rejected-panel svelte-1uetsnd"><h2 class="svelte-1uetsnd">Unfortunately this request wasn't accepted</h2> <p class="svelte-1uetsnd">The coach isn't able to run this session. You can browse other coaches or try a different time.</p> <a href="/" class="btn btn-ghost">Browse coaches</a></div>`);
      } else {
        $$renderer2.push("<!--[-1-->");
        $$renderer2.push(`<div class="share-section svelte-1uetsnd"><h2 class="svelte-1uetsnd">Share this with your friends</h2> <p class="svelte-1uetsnd">Send this link to other parents — they can sign up below.</p> <div class="share-url svelte-1uetsnd"><input type="text" readonly=""${attr("value", page.url.href)} class="svelte-1uetsnd"/></div></div> <div class="signup-panel svelte-1uetsnd"><h2 class="svelte-1uetsnd">Add your spot</h2> `);
        if (form?.joined) {
          $$renderer2.push("<!--[0-->");
          $$renderer2.push(`<div class="alert alert-success">You're in! Share the link above with the other parents to fill the group.</div>`);
        } else {
          $$renderer2.push("<!--[-1-->");
          if (form?.error) {
            $$renderer2.push("<!--[0-->");
            $$renderer2.push(`<div class="alert alert-error" style="margin-bottom: 16px;">${escape_html(form.error)}</div>`);
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--> <form method="POST" action="?/signup" class="signup-form"><div class="field-row svelte-1uetsnd"><div class="field"><label class="label" for="parentName">Your name <span class="req svelte-1uetsnd">*</span></label> <input id="parentName" name="parentName" type="text" required=""/></div> <div class="field"><label class="label" for="parentEmail">Your email <span class="req svelte-1uetsnd">*</span></label> <input id="parentEmail" name="parentEmail" type="email" required=""/></div></div> <div class="field-row svelte-1uetsnd"><div class="field"><label class="label" for="childName">Child's name <span class="req svelte-1uetsnd">*</span></label> <input id="childName" name="childName" type="text" required=""/></div> <div class="field"><label class="label" for="childAge">Child's age</label> <input id="childAge" name="childAge" type="number" min="3" max="18"/></div></div> <div class="field"><label class="label" for="notes">Notes</label> <textarea id="notes" name="notes" rows="2" placeholder="Anything the coach should know..." class="svelte-1uetsnd"></textarea></div> <button class="btn btn-primary" type="submit">Sign up for this session</button></form>`);
        }
        $$renderer2.push(`<!--]--></div>`);
      }
      $$renderer2.push(`<!--]-->`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  _page as default
};
