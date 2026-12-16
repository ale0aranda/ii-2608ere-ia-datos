export type AppRole = "pending" | "admin" | "academic" | "helper";
export type DatabaseCaseStatus = "pending_validation" | "approved" | "changes_requested";
export type DatabaseResponseStatus = "pending_review" | "reviewed";

type Table<Row, Insert, Update = Partial<Row>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type ProfileRow = {
  id: string;
  display_name: string;
  avatar_path: string | null;
  role: AppRole;
  must_change_password: boolean;
};

export type CaseRow = {
  id: string;
  title: string;
  category: string;
  context: string;
  questions: string[];
  status: DatabaseCaseStatus;
  created_by: string;
  validation_note: string | null;
  validated_by: string | null;
  validated_at: string | null;
  created_at: string;
};

export type ResponseRow = {
  id: string;
  case_id: string;
  submitted_by: string;
  answers: string[];
  status: DatabaseResponseStatus;
  created_at: string;
};

export interface Database {
  public: {
    Tables: {
      profiles: Table<
        ProfileRow,
        ProfileRow,
        Partial<Pick<ProfileRow, "display_name" | "avatar_path" | "must_change_password">>
      >;
      cases: Table<
        CaseRow,
        Omit<
          CaseRow,
          "id" | "created_at" | "validation_note" | "validated_by" | "validated_at" | "status"
        > &
        Partial<
          Pick<
            CaseRow,
            "id" | "created_at" | "validation_note" | "validated_by" | "validated_at" | "status"
          >
        >
      >;
      responses: Table<
        ResponseRow,
        Omit<ResponseRow, "id" | "created_at" | "status"> &
        Partial<Pick<ResponseRow, "id" | "created_at" | "status">>
      >;
    };
    Views: { [_ in never]: never };
    Functions: {
      resubmit_case: {
        Args: {
          p_case_id: string;
          p_title: string;
          p_category: string;
          p_context: string;
          p_questions: string[];
        };
        Returns: undefined;
      };
      review_case: {
        Args: {
          p_case_id: string;
          p_status: DatabaseCaseStatus;
          p_note: string;
        };
        Returns: undefined;
      };
    };
    Enums: {
      app_role: AppRole;
      case_status: DatabaseCaseStatus;
      response_status: DatabaseResponseStatus;
    };
    CompositeTypes: { [_ in never]: never };
  };
}
