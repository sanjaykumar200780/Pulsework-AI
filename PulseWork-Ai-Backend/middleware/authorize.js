import { hasPermission } from "../config/permissions.js";
import { securityLog } from "../services/securityLog.js";

export default function authorize(permission) {
  return (req, res, next) => {
    if (!req.user || !hasPermission(req.user.role, permission)) {
      securityLog("authorization.denied", {
        userId: req.user?._id,
        ip: req.ip,
        requestId: req.id,
        permission,
      }, req.app.locals.services?.logger);
      return res.status(403).json({ message: "Access denied" });
    }
    return next();
  };
}
