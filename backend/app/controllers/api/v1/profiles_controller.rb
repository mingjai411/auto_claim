module Api
  module V1
    class ProfilesController < ApplicationController
      def show
        render json: {
          user: {
            id: @current_user.id,
            email: @current_user.email,
            name: @current_user.name,
            role: @current_user.role,
            created_at: @current_user.created_at,
            assessments_count: @current_user.assessments.count
          }
        }
      end

      def update
        if @current_user.update(profile_params)
          render json: {
            user: {
              id: @current_user.id,
              email: @current_user.email,
              name: @current_user.name,
              role: @current_user.role
            }
          }
        else
          render json: { errors: @current_user.errors.full_messages }, status: :unprocessable_entity
        end
      end

      private

      def profile_params
        params.permit(:name, :email)
      end
    end
  end
end
