export async function listNotifications(req, res) {
  const { Notification } = req.app.locals.models;
  const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100).lean();
  return res.json({ notifications });
}

export async function markNotificationRead(req, res) {
  const { Notification } = req.app.locals.models;
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $set: { readAt: new Date() } },
    { returnDocument: "after" },
  ).lean();
  if (!notification) return res.status(404).json({ message: "Notification not found" });
  return res.json({ notification });
}
