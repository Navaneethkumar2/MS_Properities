-- Prevent two agents from sharing the same normalized mobile number.
-- Staff phone values are normalized by the application before persistence.
CREATE UNIQUE INDEX "Staff_agent_phone_key"
ON "Staff"("phone")
WHERE "role" = 'AGENT';
