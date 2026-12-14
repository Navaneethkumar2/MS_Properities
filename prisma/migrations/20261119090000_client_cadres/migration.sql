-- Add the client-approved sales cadres without replacing records or agent assignments.
INSERT INTO "HierarchyLevel" ("id", "name", "position", "percentage", "gap", "active") VALUES
  ('cadre-lmm', 'Lead Marketing Manager (LMM)', 100, 10.00, 0.00, true),
  ('cadre-gmm', 'Group Marketing Manager (GMM)', 90, 13.00, 3.00, true),
  ('cadre-amd', 'Associate Marketing Director (AMD)', 80, 16.00, 3.00, true),
  ('cadre-zmd', 'Zonal Marketing Director (ZMD)', 70, 18.50, 2.50, true),
  ('cadre-md', 'Marketing Director (MD)', 60, 21.00, 2.50, true),
  ('cadre-cmd', 'Chief Marketing Director (CMD)', 50, 23.00, 2.00, true),
  ('cadre-dm', 'Director Marketing (DM)', 40, 25.00, 2.00, true),
  ('cadre-dm-1', 'Director Marketing (DM) – 1', 30, 26.00, 1.00, true),
  ('cadre-dm-2', 'Director Marketing (DM) – 2', 20, 27.00, 1.00, true),
  ('cadre-dm-3', 'Director Marketing (DM) – 3', 10, 28.00, 1.00, true)
ON CONFLICT ("name") DO UPDATE SET
  "position" = EXCLUDED."position",
  "percentage" = EXCLUDED."percentage",
  "gap" = EXCLUDED."gap",
  "active" = true;
