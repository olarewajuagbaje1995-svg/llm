// Phase 2: Supabase foundation, identity and authorisation
//
// DRAFT / OFFLINE database type definitions.
//
// WARNING: These types are a local, hand-written draft. They are NOT generated
// from a real Supabase project and MUST be regenerated (via the Supabase CLI
// `supabase gen types typescript --project-id <ref>`) once a real Supabase
// project is linked. Until then, the app remains in clearly labelled mock mode
// and no remote database is provisioned or altered.
//
// Tables defined in supabase/migrations/:
//   profiles, staff_profiles, roles, permissions, user_roles, audit_logs,
//   programmes, cohorts, applications, enrolments,
//   courses, course_versions, modules, lessons, lesson_resources,
//   announcements,
//   storage_buckets, storage_objects, object_versions, submission_files

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          email: string | null;
          student_id: string | null;
          avatar_url: string | null;
          phone: string | null;
          timezone: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          email?: string | null;
          student_id?: string | null;
          avatar_url?: string | null;
          phone?: string | null;
          timezone?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          email?: string | null;
          student_id?: string | null;
          avatar_url?: string | null;
          phone?: string | null;
          timezone?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      staff_profiles: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          staff_id: string;
          role_code: string;
          department: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          email: string;
          staff_id: string;
          role_code: string;
          department?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          email?: string;
          staff_id?: string;
          role_code?: string;
          department?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      roles: {
        Row: {
          id: string;
          code: string;
          label: string;
          description: string | null;
          is_system: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          label: string;
          description?: string | null;
          is_system?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          label?: string;
          description?: string | null;
          is_system?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      permissions: {
        Row: {
          id: string;
          code: string;
          label: string;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          label: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          label?: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      programmes: {
        Row: {
          id: string;
          title: string;
          slug: string;
          description: string | null;
          category: string | null;
          level: string | null;
          duration: string | null;
          instructor: string | null;
          price: number | null;
          currency: string | null;
          status: 'draft' | 'published' | 'archived';
          thumbnail: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          description?: string | null;
          category?: string | null;
          level?: string | null;
          duration?: string | null;
          instructor?: string | null;
          price?: number | null;
          currency?: string | null;
          status?: 'draft' | 'published' | 'archived';
          thumbnail?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          description?: string | null;
          category?: string | null;
          level?: string | null;
          duration?: string | null;
          instructor?: string | null;
          price?: number | null;
          currency?: string | null;
          status?: 'draft' | 'published' | 'archived';
          thumbnail?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      courses: {
        Row: {
          id: string;
          programme_id: string;
          title: string;
          slug: string;
          description: string | null;
          status: 'draft' | 'published' | 'archived';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          programme_id: string;
          title: string;
          slug: string;
          description?: string | null;
          status?: 'draft' | 'published' | 'archived';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          programme_id?: string;
          title?: string;
          slug?: string;
          description?: string | null;
          status?: 'draft' | 'published' | 'archived';
          created_at?: string;
          updated_at?: string;
        };
      };
      course_versions: {
        Row: {
          id: string;
          course_id: string;
          version_number: number;
          snapshot: Json;
          change_log: string | null;
          published_at: string | null;
          created_at: string;
          created_by: string | null;
        };
        Insert: {
          id?: string;
          course_id: string;
          version_number: number;
          snapshot?: Json;
          change_log?: string | null;
          published_at?: string | null;
          created_at?: string;
          created_by?: string | null;
        };
        Update: {
          id?: string;
          course_id?: string;
          version_number?: number;
          snapshot?: Json;
          change_log?: string | null;
          published_at?: string | null;
          created_at?: string;
          created_by?: string | null;
        };
      };
      modules: {
        Row: {
          id: string;
          course_id: string;
          title: string;
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          title: string;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          course_id?: string;
          title?: string;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      lessons: {
        Row: {
          id: string;
          module_id: string;
          title: string;
          slug: string;
          lesson_type: 'video' | 'rich_text' | 'pdf' | 'slide' | 'audio' | 'image' | 'external_link';
          content: Json;
          duration_minutes: number | null;
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          module_id: string;
          title: string;
          slug: string;
          lesson_type: 'video' | 'rich_text' | 'pdf' | 'slide' | 'audio' | 'image' | 'external_link';
          content?: Json;
          duration_minutes?: number | null;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          module_id?: string;
          title?: string;
          slug?: string;
          lesson_type?: 'video' | 'rich_text' | 'pdf' | 'slide' | 'audio' | 'image' | 'external_link';
          content?: Json;
          duration_minutes?: number | null;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      lesson_completions: {
        Row: {
          id: string;
          profile_id: string;
          lesson_id: string;
          completed_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          lesson_id: string;
          completed_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          lesson_id?: string;
          completed_at?: string;
        };
      };
      video_playback_progress: {
        Row: {
          id: string;
          profile_id: string;
          lesson_id: string;
          watch_seconds: number;
          duration_seconds: number;
          completed: boolean;
          last_watched_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          lesson_id: string;
          watch_seconds?: number;
          duration_seconds?: number;
          completed?: boolean;
          last_watched_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          lesson_id?: string;
          watch_seconds?: number;
          duration_seconds?: number;
          completed?: boolean;
          last_watched_at?: string;
        };
      };
      assessments: {
        Row: {
          id: string;
          course_id: string;
          module_id: string | null;
          title: string;
          description: string | null;
          pass_threshold_pct: number;
          max_attempts: number;
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          module_id?: string | null;
          title: string;
          description?: string | null;
          pass_threshold_pct?: number;
          max_attempts?: number;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          course_id?: string;
          module_id?: string | null;
          title?: string;
          description?: string | null;
          pass_threshold_pct?: number;
          max_attempts?: number;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      assessment_scenarios: {
        Row: {
          id: string;
          assessment_id: string;
          title: string;
          prompt: string;
          scenario_type: string;
          points: number;
          position: number;
          answer_key: any;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          assessment_id: string;
          title: string;
          prompt: string;
          scenario_type: string;
          points?: number;
          position?: number;
          answer_key?: any;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          assessment_id?: string;
          title?: string;
          prompt?: string;
          scenario_type?: string;
          points?: number;
          position?: number;
          answer_key?: any;
          created_at?: string;
          updated_at?: string;
        };
      };
      assessment_attempts: {
        Row: {
          id: string;
          profile_id: string;
          assessment_id: string;
          attempt_number: number;
          started_at: string;
          completed_at: string | null;
          score_pct: number | null;
          passed: boolean;
        };
        Insert: {
          id?: string;
          profile_id: string;
          assessment_id: string;
          attempt_number?: number;
          started_at?: string;
          completed_at?: string | null;
          score_pct?: number | null;
          passed?: boolean;
        };
        Update: {
          id?: string;
          profile_id?: string;
          assessment_id?: string;
          attempt_number?: number;
          started_at?: string;
          completed_at?: string | null;
          score_pct?: number | null;
          passed?: boolean;
        };
      };
      assessment_answers: {
        Row: {
          id: string;
          attempt_id: string;
          scenario_id: string;
          answer: string | null;
          scored: boolean;
          points_earned: number;
        };
        Insert: {
          id?: string;
          attempt_id: string;
          scenario_id: string;
          answer?: string | null;
          scored?: boolean;
          points_earned?: number;
        };
        Update: {
          id?: string;
          attempt_id?: string;
          scenario_id?: string;
          answer?: string | null;
          scored?: boolean;
          points_earned?: number;
        };
      };
      rubrics: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          criteria: any;
          max_score: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          criteria?: any;
          max_score?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string | null;
          criteria?: any;
          max_score?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      rubric_criteria: {
        Row: {
          id: string;
          rubric_id: string;
          title: string;
          description: string | null;
          max_points: number;
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          rubric_id: string;
          title: string;
          description?: string | null;
          max_points?: number;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          rubric_id?: string;
          title?: string;
          description?: string | null;
          max_points?: number;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      assessment_grades: {
        Row: {
          id: string;
          attempt_id: string;
          rubric_id: string;
          assessor_id: string;
          score: number;
          feedback: string | null;
          status: string;
          graded_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          attempt_id: string;
          rubric_id: string;
          assessor_id: string;
          score?: number;
          feedback?: string | null;
          status?: string;
          graded_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          attempt_id?: string;
          rubric_id?: string;
          assessor_id?: string;
          score?: number;
          feedback?: string | null;
          status?: string;
          graded_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      reassessment_requests: {
        Row: {
          id: string;
          attempt_id: string;
          profile_id: string;
          reason: string;
          status: string;
          decided_by: string | null;
          decided_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          attempt_id: string;
          profile_id: string;
          reason: string;
          status?: string;
          decided_by?: string | null;
          decided_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          attempt_id?: string;
          profile_id?: string;
          reason?: string;
          status?: string;
          decided_by?: string | null;
          decided_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      portfolio_items: {
        Row: {
          id: string;
          profile_id: string;
          title: string;
          description: string | null;
          artifact_url: string | null;
          assessment_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          title: string;
          description?: string | null;
          artifact_url?: string | null;
          assessment_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          title?: string;
          description?: string | null;
          artifact_url?: string | null;
          assessment_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      final_projects: {
        Row: {
          id: string;
          profile_id: string;
          title: string;
          description: string | null;
          status: string;
          submission_url: string | null;
          submitted_at: string | null;
          graded_at: string | null;
          grade: number | null;
          feedback: string | null;
          assessor_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          title: string;
          description?: string | null;
          status?: string;
          submission_url?: string | null;
          submitted_at?: string | null;
          graded_at?: string | null;
          grade?: number | null;
          feedback?: string | null;
          assessor_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          title?: string;
          description?: string | null;
          status?: string;
          submission_url?: string | null;
          submitted_at?: string | null;
          graded_at?: string | null;
          grade?: number | null;
          feedback?: string | null;
          assessor_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      final_project_reviews: {
        Row: {
          id: string;
          project_id: string;
          reviewer_id: string;
          review_type: string;
          criteria_scores: any;
          overall_score: number | null;
          comments: string | null;
          submitted_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          reviewer_id: string;
          review_type?: string;
          criteria_scores?: any;
          overall_score?: number | null;
          comments?: string | null;
          submitted_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          reviewer_id?: string;
          review_type?: string;
          criteria_scores?: any;
          overall_score?: number | null;
          comments?: string | null;
          submitted_at?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      lesson_resources: {
        Row: {
          id: string;
          lesson_id: string;
          title: string;
          resource_type: 'pdf' | 'slide' | 'image' | 'audio' | 'external_link';
          url: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          lesson_id: string;
          title: string;
          resource_type: 'pdf' | 'slide' | 'image' | 'audio' | 'external_link';
          url: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          lesson_id?: string;
          title?: string;
          resource_type?: 'pdf' | 'slide' | 'image' | 'audio' | 'external_link';
          url?: string;
          created_at?: string;
        };
      };
      user_roles: {
        Row: {
          id: string;
          profile_id: string;
          role_id: string;
          assigned_by: string | null;
          assigned_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          role_id: string;
          assigned_by?: string | null;
          assigned_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          role_id?: string;
          assigned_by?: string | null;
          assigned_at?: string;
        };
      };
      cohorts: {
        Row: {
          id: string;
          programme_id: string;
          name: string;
          slug: string;
          start_date: string;
          end_date: string | null;
          capacity: number | null;
          status: 'open' | 'closed' | 'archived';
          schedule_json: any;
          capacity_checked: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          programme_id: string;
          name: string;
          slug: string;
          start_date: string;
          end_date?: string | null;
          capacity?: number | null;
          status?: 'open' | 'closed' | 'archived';
          schedule_json?: any;
          capacity_checked?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          programme_id?: string;
          name?: string;
          slug?: string;
          start_date?: string;
          end_date?: string | null;
          capacity?: number | null;
          status?: 'open' | 'closed' | 'archived';
          schedule_json?: any;
          capacity_checked?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      applications: {
        Row: {
          id: string;
          profile_id: string;
          programme_id: string;
          cohort_id: string | null;
          reference: string;
          status: 'submitted' | 'under_review' | 'accepted' | 'rejected' | 'withdrawn';
          personal_statement: string | null;
          cv_url: string | null;
          submitted_at: string;
          reviewed_by: string | null;
          reviewed_at: string | null;
          review_notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          programme_id: string;
          cohort_id?: string | null;
          reference?: string;
          status?: 'submitted' | 'under_review' | 'accepted' | 'rejected' | 'withdrawn';
          personal_statement?: string | null;
          cv_url?: string | null;
          submitted_at?: string;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          review_notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          programme_id?: string;
          cohort_id?: string | null;
          reference?: string;
          status?: 'submitted' | 'under_review' | 'accepted' | 'rejected' | 'withdrawn';
          personal_statement?: string | null;
          cv_url?: string | null;
          submitted_at?: string;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          review_notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      enrolments: {
        Row: {
          id: string;
          profile_id: string;
          programme_id: string;
          cohort_id: string;
          application_id: string | null;
          student_id: string;
          enrolment_reference: string;
          status: 'active' | 'suspended' | 'completed' | 'withdrawn' | 'refunded';
          enrolled_at: string;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          programme_id: string;
          cohort_id: string;
          application_id?: string | null;
          student_id?: string;
          enrolment_reference?: string;
          status?: 'active' | 'suspended' | 'completed' | 'withdrawn' | 'refunded';
          enrolled_at?: string;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          programme_id?: string;
          cohort_id?: string;
          application_id?: string | null;
          student_id?: string;
          enrolment_reference?: string;
          status?: 'active' | 'suspended' | 'completed' | 'withdrawn' | 'refunded';
          enrolled_at?: string;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      audit_logs: {
        Row: {
          id: string;
          actor_id: string | null;
          action: string;
          target_table: string | null;
          target_id: string | null;
          metadata: Json | null;
          ip_address: string | null;
          user_agent: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor_id?: string | null;
          action: string;
          target_table?: string | null;
          target_id?: string | null;
          metadata?: Json | null;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          actor_id?: string | null;
          action?: string;
          target_table?: string | null;
          target_id?: string | null;
          metadata?: Json | null;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
      };
      storage_buckets: {
        Row: {
          id: string;
          bucket: string;
          purpose: 'course_resources' | 'learner_submissions' | 'thumbnails_captions';
          allowed_mime_types: string[];
          max_file_size_bytes: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          bucket: string;
          purpose: 'course_resources' | 'learner_submissions' | 'thumbnails_captions';
          allowed_mime_types?: string[];
          max_file_size_bytes?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          bucket?: string;
          purpose?: 'course_resources' | 'learner_submissions' | 'thumbnails_captions';
          allowed_mime_types?: string[];
          max_file_size_bytes?: number;
          created_at?: string;
        };
      };
      storage_objects: {
        Row: {
          id: string;
          bucket_id: string;
          resource_id: string | null;
          object_name: string;
          original_file_name: string;
          mime_type: string;
          size_bytes: number;
          checksum: string;
          uploaded_by: string | null;
          created_at: string;
          updated_at: string;
          latest_version_id: string | null;
        };
        Insert: {
          id?: string;
          bucket_id: string;
          resource_id?: string | null;
          object_name: string;
          original_file_name: string;
          mime_type: string;
          size_bytes: number;
          checksum: string;
          uploaded_by?: string | null;
          created_at?: string;
          updated_at?: string;
          latest_version_id?: string | null;
        };
        Update: {
          id?: string;
          bucket_id?: string;
          resource_id?: string | null;
          object_name?: string;
          original_file_name?: string;
          mime_type?: string;
          size_bytes?: number;
          checksum?: string;
          uploaded_by?: string | null;
          created_at?: string;
          updated_at?: string;
          latest_version_id?: string | null;
        };
      };
      object_versions: {
        Row: {
          id: string;
          object_id: string;
          version_number: number;
          bucket_id: string;
          object_name: string;
          mime_type: string;
          size_bytes: number;
          checksum: string;
          storage_path: string;
          uploaded_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          object_id: string;
          version_number: number;
          bucket_id: string;
          object_name: string;
          mime_type: string;
          size_bytes: number;
          checksum: string;
          storage_path: string;
          uploaded_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          object_id?: string;
          version_number?: number;
          bucket_id?: string;
          object_name?: string;
          mime_type?: string;
          size_bytes?: number;
          checksum?: string;
          storage_path?: string;
          uploaded_by?: string | null;
          created_at?: string;
        };
      };
      submission_files: {
        Row: {
          id: string;
          submission_id: string;
          object_id: string;
          uploaded_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          submission_id: string;
          object_id: string;
          uploaded_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          submission_id?: string;
          object_id?: string;
          uploaded_by?: string | null;
          created_at?: string;
        };
      };
      support_tickets: {
        Row: {
          id: string;
          student_id: string;
          subject: string;
          category: string | null;
          message: string;
          status: string;
          response: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          subject: string;
          category?: string | null;
          message: string;
          status?: string;
          response?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          subject?: string;
          category?: string | null;
          message?: string;
          status?: string;
          response?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      challenges: {
        Row: {
          id: string;
          programme_id: string;
          cohort_id: string | null;
          title: string;
          description: string | null;
          duration_days: number;
          status: 'draft' | 'active' | 'completed' | 'archived';
          starts_at: string | null;
          ends_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          programme_id: string;
          cohort_id?: string | null;
          title: string;
          description?: string | null;
          duration_days?: number;
          status?: 'draft' | 'active' | 'completed' | 'archived';
          starts_at?: string | null;
          ends_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          programme_id?: string;
          cohort_id?: string | null;
          title?: string;
          description?: string | null;
          duration_days?: number;
          status?: 'draft' | 'active' | 'completed' | 'archived';
          starts_at?: string | null;
          ends_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      announcements: {
        Row: {
          id: string;
          title: string;
          summary: string | null;
          body: string;
          category: string;
          published_at: string;
          pinned: boolean;
          is_published: boolean;
          author_name: string | null;
          programme_title: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          summary?: string | null;
          body: string;
          category?: string;
          published_at?: string;
          pinned?: boolean;
          is_published?: boolean;
          author_name?: string | null;
          programme_title?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          summary?: string | null;
          body?: string;
          category?: string;
          published_at?: string;
          pinned?: boolean;
          is_published?: boolean;
          author_name?: string | null;
          programme_title?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      assignments: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          module_title: string | null;
          due_at: string | null;
          max_points: number;
          status: string;
          score_pct: number | null;
          feedback: string | null;
          submission_url: string | null;
          submitted_at: string | null;
          student_id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          module_title?: string | null;
          due_at?: string | null;
          max_points?: number;
          status?: string;
          score_pct?: number | null;
          feedback?: string | null;
          submission_url?: string | null;
          submitted_at?: string | null;
          student_id: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string | null;
          module_title?: string | null;
          due_at?: string | null;
          max_points?: number;
          status?: string;
          score_pct?: number | null;
          feedback?: string | null;
          submission_url?: string | null;
          submitted_at?: string | null;
          student_id?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      challenge_tasks: {
        Row: {
          id: string;
          challenge_id: string;
          day_number: number;
          title: string;
          prompt: string;
          task_type: 'read' | 'watch' | 'reflect' | 'submit' | 'quiz';
          due_offset_hours: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          challenge_id: string;
          day_number: number;
          title: string;
          prompt: string;
          task_type: 'read' | 'watch' | 'reflect' | 'submit' | 'quiz';
          due_offset_hours?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          challenge_id?: string;
          day_number?: number;
          title?: string;
          prompt?: string;
          task_type?: 'read' | 'watch' | 'reflect' | 'submit' | 'quiz';
          due_offset_hours?: number;
          created_at?: string;
        };
      };
      learner_challenge_progress: {
        Row: {
          id: string;
          enrolment_id: string;
          challenge_id: string;
          task_id: string | null;
          status: 'not_started' | 'in_progress' | 'completed' | 'skipped';
          checked_in_at: string | null;
          evidence_url: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          enrolment_id: string;
          challenge_id: string;
          task_id?: string | null;
          status?: 'not_started' | 'in_progress' | 'completed' | 'skipped';
          checked_in_at?: string | null;
          evidence_url?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          enrolment_id?: string;
          challenge_id?: string;
          task_id?: string | null;
          status?: 'not_started' | 'in_progress' | 'completed' | 'skipped';
          checked_in_at?: string | null;
          evidence_url?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: {
      module_progress: {
        Row: {
          profile_id: string;
          module_id: string;
          completed_count: number;
          total_count: number;
          progress_pct: number;
        };
        Insert: {
          profile_id?: string;
          module_id?: string;
          completed_count?: number;
          total_count?: number;
          progress_pct?: number;
        };
        Update: {
          profile_id?: string;
          module_id?: string;
          completed_count?: number;
          total_count?: number;
          progress_pct?: number;
        };
      };
      course_progress: {
        Row: {
          profile_id: string;
          course_id: string;
          completed_count: number;
          total_count: number;
          progress_pct: number;
        };
        Insert: {
          profile_id?: string;
          course_id?: string;
          completed_count?: number;
          total_count?: number;
          progress_pct?: number;
        };
        Update: {
          profile_id?: string;
          course_id?: string;
          completed_count?: number;
          total_count?: number;
          progress_pct?: number;
        };
      };
    };
    Functions: {
      current_user_role_codes: {
        Args: Record<PropertyKey, never>;
        Returns: string[];
      };
      is_my_profile: {
        Args: { profile_id: string };
        Returns: boolean;
      };
      can_manage_audit_logs: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      cohort_is_open: {
        Args: { cohort_id: string };
        Returns: boolean;
      };
      application_can_review: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      enrolment_is_active_for_student: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      programme_is_published: {
        Args: { programme_id: string };
        Returns: boolean;
      };
      course_is_published: {
        Args: { course_id: string };
        Returns: boolean;
      };
      course_latest_published_version: {
        Args: { course_id: string };
        Returns: number;
      };
      module_is_published: {
        Args: { module_id: string };
        Returns: boolean;
      };
      lesson_is_published: {
        Args: { lesson_id: string };
        Returns: boolean;
      };
      object_is_entitled: {
        Args: { object_id: string };
        Returns: boolean;
      };
      challenge_is_active: {
        Args: { challenge_id: string };
        Returns: boolean;
      };
      learner_can_check_in: {
        Args: { enrolment_id: string; task_id: string };
        Returns: boolean;
      };
      enrolment_has_active_challenge: {
        Args: { enrolment_id: string };
        Returns: boolean;
      };
      current_user_has_any_role: {
        Args: { role_codes: string[] };
        Returns: boolean;
      };
      lesson_is_completed: {
        Args: { profile_id: string; lesson_id: string };
        Returns: boolean;
      };
      module_progress_pct: {
        Args: { profile_id: string; module_id: string };
        Returns: number;
      };
      course_progress_pct: {
        Args: { profile_id: string; course_id: string };
        Returns: number;
      };
      video_playback_is_complete: {
        Args: { p_profile_id: string; p_lesson_id: string };
        Returns: boolean;
      };
      submit_assessment: {
        Args: { p_attempt_id: string };
        Returns: any;
      };
      is_assessment_passed: {
        Args: { p_profile_id: string; p_assessment_id: string };
        Returns: boolean;
      };
      publish_grade: {
        Args: { p_attempt_id: string; p_rubric_id: string; p_score: number; p_feedback: string };
        Returns: any;
      };
      request_reassessment: {
        Args: { p_attempt_id: string; p_reason: string };
        Returns: any;
      };
      is_reassessment_allowed: {
        Args: { p_profile_id: string; p_attempt_id: string };
        Returns: boolean;
      };
      submit_final_project: {
        Args: { p_project_id: string };
        Returns: any;
      };
      assign_reviewer: {
        Args: { p_project_id: string; p_reviewer_id: string };
        Returns: any;
      };
      record_project_review: {
        Args: { p_project_id: string; p_criteria_scores: any; p_overall_score: number; p_comments: string };
        Returns: any;
      };
      is_final_project_submitted: {
        Args: { p_profile_id: string };
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
