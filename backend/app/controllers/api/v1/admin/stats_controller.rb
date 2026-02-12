module Api
  module V1
    module Admin
      class StatsController < ApplicationController
        before_action :require_admin!

        def show
          render json: {
            stats: {
              total_assessments: Assessment.count,
              assessments_today: Assessment.where("created_at >= ?", Time.current.beginning_of_day).count,
              assessments_this_week: Assessment.where("created_at >= ?", 7.days.ago).count,
              avg_estimated_cost: Assessment.where.not(total_estimated_min: nil).average(:total_estimated_min)&.round(2),
              avg_confidence: Damage.average(:confidence)&.round(2),
              total_users: User.count,
              status_breakdown: Assessment.group(:status).count,
              assessments_per_day: Assessment
                .where("created_at >= ?", 30.days.ago)
                .group("DATE(created_at)")
                .count
                .map { |date, count| { date: date.to_s, count: count } },
              top_damage_types: Damage.group(:damage_type).count
                .sort_by { |_, v| -v }
                .first(10)
                .map { |type, count| { type: type, count: count } },
              confidence_distribution: {
                high: Damage.where("confidence >= 0.8").count,
                medium: Damage.where("confidence >= 0.5 AND confidence < 0.8").count,
                low: Damage.where("confidence < 0.5").count
              }
            }
          }
        end
      end
    end
  end
end
