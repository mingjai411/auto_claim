module Api
  module V1
    module Admin
      class AssessmentsController < ApplicationController
        before_action :require_admin!

        def index
          assessments = Assessment.includes(:user, :damages).order(created_at: :desc)

          # Filtering
          assessments = assessments.where(status: params[:status]) if params[:status].present?
          assessments = assessments.where(user_id: params[:user_id]) if params[:user_id].present?

          # Pagination
          page = (params[:page] || 1).to_i
          per_page = (params[:per_page] || 20).to_i
          total = assessments.count
          assessments = assessments.offset((page - 1) * per_page).limit(per_page)

          render json: {
            assessments: assessments.map { |a|
              {
                id: a.id,
                user_email: a.user.email,
                status: a.status,
                total_estimated_min: a.total_estimated_min,
                total_estimated_max: a.total_estimated_max,
                damages_count: a.damages.count,
                avg_confidence: a.damages.average(:confidence)&.round(2),
                created_at: a.created_at
              }
            },
            pagination: {
              page: page,
              per_page: per_page,
              total: total,
              total_pages: (total.to_f / per_page).ceil
            }
          }
        end
      end
    end
  end
end
