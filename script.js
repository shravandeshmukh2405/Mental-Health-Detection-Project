(() => {
  "use strict";

  // FastAPI backend
  const API_BASE = "http://127.0.0.1:8000";

  const form = document.getElementById("predict-form");
  const submitBtn = document.getElementById("submit-btn");
  const resetBtn = document.getElementById("reset-btn");
  const retryBtn = document.getElementById("error-retry-btn");

  // Result states
  const states = {
    idle: document.getElementById("state-idle"),
    loading: document.getElementById("state-loading"),
    result: document.getElementById("state-result"),
    error: document.getElementById("state-error")
  };

  const scoreNumber = document.getElementById("score-number");
  const scoreRing = document.getElementById("score-ring");
  const scoreBand = document.getElementById("score-band");
  const scoreContext = document.getElementById("score-context");

  const stressGroup = document.getElementById("stress_level_group");
  const stressInput = document.getElementById("stress_level");

  const errorLabel = document.getElementById("error-label");
  const errorCopy = document.getElementById("error-copy");


  // ============================================================
  // STATE MANAGEMENT
  // ============================================================

  function showState(name) {
    Object.values(states).forEach(element => {
      element.hidden = true;
    });

    states[name].hidden = false;
  }


  function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.classList.toggle("loading", isLoading);

    if (isLoading) {
      showState("loading");
    }
  }


  // ============================================================
  // VALIDATION
  // ============================================================

  function getField(input) {
    return input?.closest(".field");
  }


  function setError(input, message) {
    const wrapper = getField(input);

    if (!wrapper) return;

    wrapper.classList.add("field-error");

    const errorMessage = wrapper.querySelector(".error-msg");

    if (errorMessage) {
      errorMessage.textContent = message;
    }
  }


  function clearError(input) {
    const wrapper = getField(input);

    if (!wrapper) return;

    wrapper.classList.remove("field-error");

    const errorMessage = wrapper.querySelector(".error-msg");

    if (errorMessage) {
      errorMessage.textContent = "";
    }
  }


  function clearAllErrors() {
    form.querySelectorAll(".field").forEach(field => {
      field.classList.remove("field-error");
    });

    form.querySelectorAll(".error-msg").forEach(message => {
      message.textContent = "";
    });

    const stressError = document.getElementById("stress-error");

    if (stressError) {
      stressError.style.display = "";
      stressError.textContent = "";
    }
  }


  // ============================================================
  // COLLECT FORM DATA
  // ============================================================

  function collectPayload() {
    const formData = new FormData(form);

    return {

      age:
        formData.get("age") === ""
          ? NaN
          : Number.parseInt(formData.get("age"), 10),

      gender:
        formData.get("gender") || "",

      country:
        (formData.get("country") || "").trim(),

      academic_level:
        formData.get("academic_level") || "",

      most_used_platform:
        formData.get("most_used_platform") || "",

      purpose_of_use:
        formData.get("purpose_of_use") || "",

      avg_daily_usage_hours:
        formData.get("avg_daily_usage_hours") === ""
          ? NaN
          : Number.parseFloat(
              formData.get("avg_daily_usage_hours")
            ),

      daily_unlocks:
        formData.get("daily_unlocks") === ""
          ? NaN
          : Number.parseInt(
              formData.get("daily_unlocks"),
              10
            ),

      study_hours:
        formData.get("study_hours") === ""
          ? NaN
          : Number.parseFloat(
              formData.get("study_hours")
            ),

      physical_activity_hours:
        formData.get("physical_activity_hours") === ""
          ? NaN
          : Number.parseFloat(
              formData.get("physical_activity_hours")
            ),

      sleep_hours_per_night:
        formData.get("sleep_hours_per_night") === ""
          ? NaN
          : Number.parseFloat(
              formData.get("sleep_hours_per_night")
            ),

      stress_level:
        formData.get("stress_level") || ""
    };
  }


  // ============================================================
  // CLIENT-SIDE VALIDATION
  // ============================================================

  function validate(payload) {

    const errors = [];

    const ranges = [

      ["age", 10, 100],

      ["avg_daily_usage_hours", 0, 24],

      ["daily_unlocks", 0, Infinity],

      ["study_hours", 0, 24],

      ["physical_activity_hours", 0, 24],

      ["sleep_hours_per_night", 0, 24]

    ];


    // Numeric fields

    ranges.forEach(([key, minimum, maximum]) => {

      const input = document.getElementById(key);

      const value = payload[key];


      if (Number.isNaN(value)) {

        errors.push([
          input,
          "This field is required."
        ]);

      }

      else if (value < minimum || value > maximum) {

        errors.push([
          input,
          `Use a value between ${minimum} and ${
            maximum === Infinity ? "∞" : maximum
          }.`
        ]);

      }

    });


    // Required text/select fields

    const requiredFields = [
      "gender",
      "country",
      "academic_level",
      "most_used_platform",
      "purpose_of_use"
    ];


    requiredFields.forEach(key => {

      const input = document.getElementById(key);

      if (!payload[key]) {

        errors.push([
          input,
          "Please select or enter a value."
        ]);

      }

    });


    // Stress level

    if (!payload.stress_level) {

      const stressError =
        document.getElementById("stress-error");

      if (stressError) {

        stressError.textContent =
          "Choose a stress level.";

        stressError.style.display = "block";

      }

      errors.push([
        stressInput,
        "Choose a stress level."
      ]);

    }


    return errors;
  }


  // ============================================================
  // SCORE INTERPRETATION
  // ============================================================

  function getScoreBand(score) {

    if (score < 4) {

      return {
        label: "Strained signal",

        context:
          "The prediction indicates a lower wellness score. Consider reviewing sleep, screen time and daily balance."
      };

    }


    if (score < 7) {

      return {
        label: "Balanced signal",

        context:
          "The prediction suggests a fairly steady baseline, with some room for healthier recovery and routine."
      };

    }


    return {

      label: "Strong signal",

      context:
        "The prediction indicates a stronger wellness baseline based on the information provided."

    };

  }


  // ============================================================
  // DISPLAY RESULT
  // ============================================================

  function renderResult(rawScore) {

    let score = Number(rawScore);


    // Make sure score is between 0 and 10

    score = Math.max(
      0,
      Math.min(10, score)
    );


    const percentage = score * 10;

    const band = getScoreBand(score);


    // Score number

    scoreNumber.textContent =
      score.toFixed(2);


    // Score label

    scoreBand.textContent =
      band.label;


    // Explanation

    scoreContext.textContent =
      band.context;


    // Update circular score indicator

    scoreRing.style.setProperty(
      "--score",
      `${percentage}%`
    );


    showState("result");

  }


  // ============================================================
  // ERROR DISPLAY
  // ============================================================

  function renderError(title, message) {

    errorLabel.textContent =
      title;

    errorCopy.textContent =
      message;

    showState("error");

  }


  // ============================================================
  // FASTAPI VALIDATION ERRORS
  // ============================================================

  function applyServerErrors(detail) {

    if (!Array.isArray(detail)) {
      return false;
    }


    let matched = false;


    detail.forEach(error => {

      const location =
        Array.isArray(error.loc)
          ? error.loc
          : [];


      const fieldName =
        location[location.length - 1];


      const input =
        fieldName === "stress_level"
          ? stressInput
          : document.getElementById(fieldName);


      if (input) {

        setError(
          input,
          error.msg || "Invalid value."
        );

        matched = true;

      }

    });


    return matched;

  }


  // ============================================================
  // STRESS BUTTONS
  // ============================================================

  stressGroup
    .querySelectorAll("button")
    .forEach(button => {

      button.addEventListener(
        "click",
        () => {

          // Remove previous selection

          stressGroup
            .querySelectorAll("button")
            .forEach(btn => {
              btn.classList.remove("active");
            });


          // Select clicked button

          button.classList.add("active");


          // Store value in hidden input

          stressInput.value =
            button.dataset.value;


          // Clear stress error

          const stressError =
            document.getElementById(
              "stress-error"
            );


          if (stressError) {

            stressError.textContent = "";

            stressError.style.display = "";

          }

        }
      );

    });


  // ============================================================
  // LIVE ERROR CLEARING
  // ============================================================

  form
    .querySelectorAll("input, select")
    .forEach(input => {

      input.addEventListener(
        "input",
        () => clearError(input)
      );


      input.addEventListener(
        "change",
        () => clearError(input)
      );

    });


  // ============================================================
  // SUBMIT FORM
  // ============================================================

  form.addEventListener(
    "submit",
    async event => {

      event.preventDefault();


      clearAllErrors();


      // Collect inputs

      const payload =
        collectPayload();


      // Validate

      const errors =
        validate(payload);


      if (errors.length > 0) {

        errors.forEach(
          ([input, message]) => {

            if (
              input &&
              input !== stressInput
            ) {

              setError(
                input,
                message
              );

            }

          }
        );


        // Focus first invalid field

        const firstInvalid =
          errors[0][0];


        if (
          firstInvalid &&
          firstInvalid !== stressInput
        ) {

          firstInvalid.focus();

        }


        return;

      }


      // Start loading

      setLoading(true);


      try {

        // Send request to FastAPI

        const response =
          await fetch(
            `${API_BASE}/predict`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json"
              },

              body:
                JSON.stringify(payload)
            }
          );


        // FastAPI validation error

        if (response.status === 422) {

          const body =
            await response
              .json()
              .catch(() => null);


          const matched =
            body &&
            applyServerErrors(
              body.detail
            );


          renderError(

            "Check your inputs",

            matched
              ? "The API rejected one or more fields. The affected fields are highlighted."
              : "The API rejected the submission. Review your inputs and try again."

          );


          return;

        }


        // Other HTTP errors

        if (!response.ok) {

          const body =
            await response
              .json()
              .catch(() => null);


          const message =
            body &&
            typeof body.detail === "string"

              ? body.detail

              : `The API returned status ${response.status}.`;


          renderError(
            "Prediction failed",
            message
          );


          return;

        }


        // Parse successful response

        const data =
          await response.json();


        // Check prediction exists

        if (
          typeof data.predicted_mental_health_score
          !== "number"
        ) {

          renderError(
            "Unexpected response",
            "The API response did not contain a valid predicted score."
          );


          return;

        }


        // Display prediction

        renderResult(
          data.predicted_mental_health_score
        );

      }


      catch (error) {

        console.error(
          "Prediction error:",
          error
        );


        renderError(

          "Server unavailable",

          `Could not connect to ${API_BASE}. Start your FastAPI server and make sure the /predict endpoint is available.`

        );

      }


      finally {

        setLoading(false);

      }

    }
  );


  // ============================================================
  // RESET
  // ============================================================

  resetBtn.addEventListener(
    "click",
    () => {

      showState("idle");

    }
  );


  retryBtn.addEventListener(
    "click",
    () => {

      showState("idle");

    }
  );


  // ============================================================
  // INITIAL STATE
  // ============================================================

  showState("idle");

})();