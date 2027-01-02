
param(
    [string]$BaseUrl = "http://localhost:8080"
)

$ErrorActionPreference = "Stop"

$BaseUrl = $BaseUrl.TrimEnd("/")

function Assert-Condition {

    param(
        [bool]$Condition,
        [string]$Message
    )

    if (-not $Condition) {

        throw "FAILED: $Message"

    }

    Write-Host "PASS: $Message" `
        -ForegroundColor Green

}

function Assert-NotFound {

    param(
        [string]$Path
    )

    try {

        Invoke-WebRequest `
            -Uri "$BaseUrl$Path" `
            -UseBasicParsing |
            Out-Null

        throw "Unexpected success for $Path"

    }
    catch {

        if (
            $_.Exception.Response -and
            [int]$_.Exception.Response.StatusCode -eq 404
        ) {

            Write-Host "PASS: $Path returns 404" `
                -ForegroundColor Green

            return

        }

        throw

    }

}


Write-Host ""
Write-Host "AnteaterPlan Docker Smoke Tests"
Write-Host "Target: $BaseUrl"
Write-Host ""


# Test 1: Frontend availability
$frontend = Invoke-WebRequest `
    -Uri "$BaseUrl/" `
    -UseBasicParsing

Assert-Condition `
    ($frontend.StatusCode -eq 200) `
    "Frontend is available"


# Test 2: Backend health
$health = Invoke-RestMethod `
    -Uri "$BaseUrl/health"

Assert-Condition `
    ($health.status -eq "healthy") `
    "Backend health check"


# Test 3: Course catalog
$courses = Invoke-RestMethod `
    -Uri "$BaseUrl/api/v1/courses"

Assert-Condition `
    (@($courses).Count -gt 0) `
    "Course catalog contains courses"


# Test 4: Degree programs
$programs = Invoke-RestMethod `
    -Uri "$BaseUrl/api/v1/degrees"

Assert-Condition `
    (@($programs).Count -gt 0) `
    "Degree programs are available"


# Test 5: Production configuration
$config = Invoke-RestMethod `
    -Uri "$BaseUrl/api/v1/config"

Assert-Condition `
    ($config.saved_plans_enabled -eq $false) `
    "Shared saved-plan storage is disabled"


# Test 6: Academic plan generation
$payload = @{
    completed_courses = @("ICS 31")
    start_quarter = "Fall"
    start_year = 2027
    max_units = 16
    max_quarters = 12
    target_courses = @("ICS 32")
} | ConvertTo-Json -Depth 5

$plan = Invoke-RestMethod `
    -Uri "$BaseUrl/api/v1/plans/generate" `
    -Method Post `
    -ContentType "application/json" `
    -Body $payload

Assert-Condition `
    ($plan.total_units -gt 0) `
    "Academic plan generation succeeds"

Assert-Condition `
    ($plan.is_complete -eq $true) `
    "Targeted academic plan is complete"


# Test 7: Shared persistence is inaccessible
Assert-NotFound "/api/v1/saved-plans"


Write-Host ""
Write-Host "All smoke tests passed." `
    -ForegroundColor Green

Write-Host ""
