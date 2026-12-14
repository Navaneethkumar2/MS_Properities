-- Rename the existing enum value in-place, preserving all plot records.
ALTER TYPE "PlotStatus" RENAME VALUE 'RESERVED' TO 'BOOKED';
ALTER TYPE "PlotStatus" ADD VALUE 'BLOCKED';
