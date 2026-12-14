import { db } from "../lib/db";
import { currentActor } from "../lib/team-auth";
import { currentCustomer } from "../lib/customer-auth";
import { markNotificationsRead } from "./notification-actions";
import NotificationPopover from "./notification-popover";
export default async function Notifications({
  customer = false,
}: {
  customer?: boolean;
}) {
  const key = customer
    ? await currentCustomer().then((c) => (c ? `customer:${c.id}` : null))
    : await currentActor().then((a) => a?.key);
  if (!key) return null;
  const [items, unread] = await Promise.all([
    db.notification.findMany({
      where: { recipientKey: key },
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
    db.notification.count({ where: { recipientKey: key, readAt: null } }),
  ]);
  return (
    <NotificationPopover unread={unread}>
      <div className="notification-list">
        <h3>Notifications</h3>
        <form action={markNotificationsRead}>
          <input
            type="hidden"
            name="customer"
            value={customer ? "true" : "false"}
          />
          <button className="secondary">Mark all read</button>
        </form>
        {items.map((n) => (
          <article key={n.id}>
            <strong>
              {!n.readAt && "● "}
              {n.message}
            </strong>
            <small>
              {n.createdAt.toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata",
              })}
            </small>
          </article>
        ))}
        {!items.length && <p>No notifications yet.</p>}
      </div>
    </NotificationPopover>
  );
}
