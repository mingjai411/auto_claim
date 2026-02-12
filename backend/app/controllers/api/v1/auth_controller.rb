module Api
  module V1
    class AuthController < ApplicationController
      skip_before_action :authenticate_request

      def register
        user = User.new(register_params)

        if user.save
          token = user.generate_jwt
          render json: {
            user: user_payload(user),
            token: token
          }, status: :created
        else
          render json: { errors: user.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def login
        user = User.find_by(email: login_params[:email])

        if user&.authenticate(login_params[:password])
          token = user.generate_jwt
          render json: {
            user: user_payload(user),
            token: token
          }
        else
          render json: { error: "Invalid email or password" }, status: :unauthorized
        end
      end

      def forgot_password
        user = User.find_by(email: params[:email])

        if user
          token = SecureRandom.hex(20)
          user.update(
            reset_password_token: token,
            reset_password_sent_at: Time.current
          )
          # In production, send email here
        end

        # Always return success to prevent email enumeration
        render json: { message: "If the email exists, a reset link has been sent." }
      end

      private

      def register_params
        params.permit(:email, :password, :password_confirmation, :name)
      end

      def login_params
        params.permit(:email, :password)
      end

      def user_payload(user)
        {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          created_at: user.created_at
        }
      end
    end
  end
end
