/**
 * BR-TSR-001: the shape of a design code (src/features/designer/domain/design.ts explains the
 * letters). One rule for the table's check constraint, the booking schema and the designer.
 */
export const DESIGN_CODE = /^1[kobrs][kou][1-6][pmks](-[0-9a-f]{6}[dfyocpawbi][0-9a-f]{6}){5}$/;
