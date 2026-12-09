CREATE TYPE "AppRole" AS ENUM ('USER', 'REVIEWER', 'ADMIN');

CREATE TABLE "user_profiles" (
    "id" TEXT NOT NULL,
    "authUserId" UUID NOT NULL,
    "role" "AppRole" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_profiles_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "user_profiles_authUserId_key" ON "user_profiles"("authUserId");

-- Default-deny database access for browser roles. The API uses its server-side
-- database connection; no client-facing policies are created in this foundation.
ALTER TABLE "assets" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "user_profiles" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "assets" FROM PUBLIC;
REVOKE ALL ON TABLE "user_profiles" FROM PUBLIC;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON TABLE "assets" FROM anon';
        EXECUTE 'REVOKE ALL ON TABLE "user_profiles" FROM anon';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
        EXECUTE 'REVOKE ALL ON TABLE "assets" FROM authenticated';
        EXECUTE 'REVOKE ALL ON TABLE "user_profiles" FROM authenticated';
    END IF;
END
$$;
