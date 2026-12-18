
import { describe, expect, it } from "vitest";
import {
  validateTransition,
  getAllowedTransitions,
  isTerminalStatus,
} from "@/lib/workflow/transitions";
import {
  REQUEST_STATUSES,
  USER_ROLES,
  type RequestStatus,
  type UserRole,
} from "@/types";

describe("Request workflow", () => {
  describe("Valid transitions", () => {
    it("allows a creator to submit their own draft", () => {
      expect(
        validateTransition("Draft", "Submitted", "Creator", true)
      ).toMatchObject({ allowed: true });
    });

    it("allows a creator to cancel their own draft", () => {
      expect(
        validateTransition("Draft", "Cancelled", "Creator", true)
      ).toMatchObject({ allowed: true });
    });

    it("allows a creator to cancel a submitted request", () => {
      expect(
        validateTransition("Submitted", "Cancelled", "Creator", true)
      ).toMatchObject({ allowed: true });
    });

    it("allows a reviewer to approve a submitted request", () => {
      expect(
        validateTransition("Submitted", "Approved", "Reviewer", false)
      ).toMatchObject({ allowed: true });
    });

    it("allows a reviewer to reject a submitted request", () => {
      expect(
        validateTransition("Submitted", "Rejected", "Reviewer", false)
      ).toMatchObject({ allowed: true });
    });
  });

  describe("Role-based permissions", () => {
    it("prevents creators from approving requests", () => {
      expect(
        validateTransition("Submitted", "Approved", "Creator", true)
      ).toMatchObject({
        allowed: false,
        code: "FORBIDDEN",
        status: 403,
      });
    });

    it("prevents creators from rejecting requests", () => {
      expect(
        validateTransition("Submitted", "Rejected", "Creator", true)
      ).toMatchObject({
        allowed: false,
        code: "FORBIDDEN",
      });
    });

    it("prevents reviewers from submitting drafts", () => {
      expect(
        validateTransition("Draft", "Submitted", "Reviewer", false)
      ).toMatchObject({ allowed: false });
    });

    it("prevents reviewers from cancelling requests", () => {
      expect(
        validateTransition("Submitted", "Cancelled", "Reviewer", false)
      ).toMatchObject({ allowed: false });
    });

    it("prevents creators from submitting another user's draft", () => {
      expect(
        validateTransition("Draft", "Submitted", "Creator", false)
      ).toMatchObject({
        allowed: false,
        code: "FORBIDDEN",
      });
    });

    it("prevents creators from cancelling another user's request", () => {
      expect(
        validateTransition("Submitted", "Cancelled", "Creator", false)
      ).toMatchObject({ allowed: false });
    });
  });

  describe("Invalid transitions", () => {
    it("prevents direct approval of a draft", () => {
      expect(
        validateTransition("Draft", "Approved", "Reviewer", false)
      ).toMatchObject({
        allowed: false,
        code: "INVALID_TRANSITION",
        status: 409,
      });
    });

    it("prevents direct rejection of a draft", () => {
      expect(
        validateTransition("Draft", "Rejected", "Reviewer", false)
      ).toMatchObject({ allowed: false });
    });

    it("prevents reverting submitted requests to draft", () => {
      expect(
        validateTransition("Submitted", "Draft", "Creator", true)
      ).toMatchObject({ allowed: false });
    });

    it.each(REQUEST_STATUSES)(
      "prevents same-status transition for %s",
      (status) => {
        expect(
          validateTransition(status, status, "Creator", true)
        ).toMatchObject({ allowed: false });
      }
    );
  });

  describe("Terminal states", () => {
    const terminalStatuses: RequestStatus[] = [
      "Approved",
      "Rejected",
      "Cancelled",
    ];

    it.each(terminalStatuses)(
      "recognizes %s as terminal",
      (status) => {
        expect(isTerminalStatus(status)).toBe(true);
      }
    );

    it.each(["Draft", "Submitted"] as const)(
      "recognizes %s as non-terminal",
      (status) => {
        expect(isTerminalStatus(status)).toBe(false);
      }
    );

    for (const current of terminalStatuses) {
      for (const target of REQUEST_STATUSES) {
        for (const role of USER_ROLES) {
          it(`blocks ${current} to ${target} for ${role}`, () => {
            expect(
              validateTransition(current, target, role, true)
            ).toMatchObject({ allowed: false });
          });
        }
      }
    }
  });

  describe("Available workflow actions", () => {
    it("returns submit and cancel for a creator's draft", () => {
      expect(
        getAllowedTransitions("Draft", "Creator", true).sort()
      ).toEqual(["Cancelled", "Submitted"]);
    });

    it("returns only cancel for a creator's submitted request", () => {
      expect(
        getAllowedTransitions("Submitted", "Creator", true)
      ).toEqual(["Cancelled"]);
    });

    it("returns approve and reject for reviewers", () => {
      expect(
        getAllowedTransitions("Submitted", "Reviewer", false).sort()
      ).toEqual(["Approved", "Rejected"]);
    });

    it("returns no actions for another creator's draft", () => {
      expect(
        getAllowedTransitions("Draft", "Creator", false)
      ).toEqual([]);
    });

    it("returns no actions for reviewer draft access", () => {
      expect(
        getAllowedTransitions("Draft", "Reviewer", false)
      ).toEqual([]);
    });

    it.each(["Approved", "Rejected", "Cancelled"] as const)(
      "returns no actions for terminal status %s",
      (status) => {
        expect(
          getAllowedTransitions(status, "Creator", true)
        ).toEqual([]);

        expect(
          getAllowedTransitions(status, "Reviewer", false)
        ).toEqual([]);
      }
    );
  });

  describe("Complete workflow transition matrix", () => {
    const allowed = new Set([
      "Draft:Submitted:Creator:true",
      "Draft:Cancelled:Creator:true",
      "Submitted:Cancelled:Creator:true",
      "Submitted:Approved:Reviewer:true",
      "Submitted:Approved:Reviewer:false",
      "Submitted:Rejected:Reviewer:true",
      "Submitted:Rejected:Reviewer:false",
    ]);

    const cases: [
      RequestStatus,
      RequestStatus,
      UserRole,
      boolean
    ][] = [];

    for (const current of REQUEST_STATUSES) {
      for (const target of REQUEST_STATUSES) {
        for (const role of USER_ROLES) {
          for (const owner of [true, false]) {
            cases.push([current, target, role, owner]);
          }
        }
      }
    }

    it.each(cases)(
      "%s to %s by %s, owner=%s",
      (current, target, role, owner) => {
        const expected = allowed.has(
          `${current}:${target}:${role}:${owner}`
        );

        expect(
          validateTransition(current, target, role, owner).allowed
        ).toBe(expected);
      }
    );
  });
});
