module Api
  module V1
    class AssessmentsController < ApplicationController
      def index
        assessments = @current_user.assessments.order(created_at: :desc)
        render json: {
          assessments: assessments.map { |a| assessment_payload(a) }
        }
      end

      def show
        assessment = @current_user.assessments.find_by(id: params[:id])

        unless assessment
          render json: { error: "Assessment not found" }, status: :not_found
          return
        end

        render json: {
          assessment: assessment_detail_payload(assessment)
        }
      end

      def create
        unless params[:image]
          render json: { error: "Image is required" }, status: :unprocessable_entity
          return
        end

        assessment = @current_user.assessments.new(status: "pending")
        assessment.original_image.attach(params[:image])

        if assessment.save
          # Process assessment in background-like manner
          ProcessAssessmentService.new(assessment).call

          render json: {
            assessment: assessment_detail_payload(assessment.reload)
          }, status: :created
        else
          render json: { errors: assessment.errors.full_messages }, status: :unprocessable_entity
        end
      end

      private

      def assessment_payload(assessment)
        {
          id: assessment.id,
          status: assessment.status,
          total_estimated_min: assessment.total_estimated_min,
          total_estimated_max: assessment.total_estimated_max,
          created_at: assessment.created_at,
          damages_count: assessment.damages.count,
          original_image_url: assessment.original_image.attached? ?
            url_for(assessment.original_image) : nil
        }
      end

      def assessment_detail_payload(assessment)
        {
          id: assessment.id,
          status: assessment.status,
          total_estimated_min: assessment.total_estimated_min,
          total_estimated_max: assessment.total_estimated_max,
          created_at: assessment.created_at,
          original_image_url: assessment.original_image.attached? ?
            url_for(assessment.original_image) : nil,
          annotated_image_url: assessment.annotated_image.attached? ?
            url_for(assessment.annotated_image) : nil,
          damages: assessment.damages.map { |d|
            {
              id: d.id,
              damage_type: d.damage_type,
              car_part: d.car_part,
              severity_score: d.severity_score,
              confidence: d.confidence,
              bbox: d.bbox_json,
              estimated_min: d.estimated_min,
              estimated_max: d.estimated_max
            }
          }
        }
      end
    end
  end
end
