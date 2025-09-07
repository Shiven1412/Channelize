export function requireAdmin(req, res, next) {
if (req.user?.role !== 'admin') {
return res.status(403).json({ error: 'Admin only' });
}
console.log("User in requireAdmin:", req.user);
next();
}