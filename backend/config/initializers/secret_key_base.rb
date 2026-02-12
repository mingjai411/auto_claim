require "active_support/core_ext/integer/time"

Rails.application.configure do
  config.secret_key_base = ENV.fetch("SECRET_KEY_BASE") { "dev_secret_key_base_autoclaim_2024" }
end
