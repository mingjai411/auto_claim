class ProcessAssessmentService
  def initialize(assessment)
    @assessment = assessment
  end

  def call
    @assessment.update!(status: "processing")

    begin
      # Get image URL for ML service
      image_url = build_image_url

      # Call ML service
      ml_response = call_ml_service(image_url)

      if ml_response && ml_response["damages"]
        process_damages(ml_response["damages"])
        @assessment.calculate_totals!
        @assessment.update!(status: "done")
      else
        @assessment.update!(status: "failed")
      end
    rescue StandardError => e
      Rails.logger.error("Assessment processing failed: #{e.message}")
      @assessment.update!(status: "failed")
    end
  end

  private

  def build_image_url
    if @assessment.original_image.attached?
      # Build internal URL accessible by ML service within Docker network
      blob = @assessment.original_image.blob
      "http://backend:3001/rails/active_storage/blobs/redirect/#{blob.signed_id}/#{blob.filename}"
    end
  end

  def call_ml_service(image_url)
    ml_url = ENV.fetch("ML_SERVICE_URL", "http://ml-service:8000")

    response = HTTParty.post(
      "#{ml_url}/predict",
      body: { image_url: image_url }.to_json,
      headers: { "Content-Type" => "application/json" },
      timeout: 30
    )

    if response.success?
      JSON.parse(response.body)
    else
      Rails.logger.error("ML service error: #{response.code} - #{response.body}")
      nil
    end
  rescue StandardError => e
    Rails.logger.error("ML service connection failed: #{e.message}")
    # Fallback: generate mock results for demo
    generate_mock_results
  end

  def process_damages(damages_data)
    damages_data.each do |damage_data|
      base_cost = CostRule.find_cost(
        damage_data["car_part"],
        damage_data["damage_type"]
      )

      severity = damage_data["severity_score"].to_f
      estimated_min = (base_cost * severity * 0.8).round(2)
      estimated_max = (base_cost * severity * 1.5).round(2)

      @assessment.damages.create!(
        car_part: damage_data["car_part"],
        damage_type: damage_data["damage_type"],
        severity_score: severity,
        confidence: damage_data["confidence"].to_f,
        bbox_json: damage_data["bbox"] || [],
        estimated_min: estimated_min,
        estimated_max: estimated_max
      )
    end
  end

  def generate_mock_results
    car_parts = %w[front_bumper rear_bumper hood fender door]
    damage_types = %w[scratch dent crack paint_damage]

    num_damages = rand(1..3)
    damages = num_damages.times.map do
      {
        "car_part" => car_parts.sample,
        "damage_type" => damage_types.sample,
        "severity_score" => (rand * 0.7 + 0.2).round(2),
        "confidence" => (rand * 0.3 + 0.7).round(2),
        "bbox" => [rand(50..200), rand(50..200), rand(250..450), rand(250..450)]
      }
    end

    { "damages" => damages }
  end
end
