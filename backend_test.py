import requests
import sys
from datetime import datetime, timedelta
import json

class VeterinaryClinicAPITester:
    def __init__(self, base_url="https://paw-care-premium.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            print(f"   Status: {response.status_code}")
            
            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    return success, response_data
                except:
                    return success, {}
            else:
                self.failed_tests.append({
                    'test': name,
                    'expected': expected_status,
                    'actual': response.status_code,
                    'endpoint': endpoint,
                    'method': method,
                    'response': response.text[:200] if response.text else 'No response body'
                })
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}")
                return False, {}

        except requests.exceptions.RequestException as e:
            self.failed_tests.append({
                'test': name,
                'error': str(e),
                'endpoint': endpoint,
                'method': method
            })
            print(f"❌ Failed - Network Error: {str(e)}")
            return False, {}
        except Exception as e:
            self.failed_tests.append({
                'test': name,
                'error': str(e),
                'endpoint': endpoint,
                'method': method
            })
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test API root endpoint"""
        return self.run_test(
            "API Root Endpoint",
            "GET",
            "",
            200
        )

    def test_create_appointment(self):
        """Test appointment creation"""
        # Prepare test data
        test_appointment = {
            "full_name": "John Doe",
            "phone": "+1234567890",
            "pet_type": "dog",
            "service": "checkup",
            "preferred_date": (datetime.now() + timedelta(days=7)).strftime("%Y-%m-%d"),
            "message": "Regular checkup for my dog"
        }
        
        success, response = self.run_test(
            "Create Appointment",
            "POST",
            "appointments",
            200,
            data=test_appointment
        )
        
        if success and response:
            # Validate response structure
            required_fields = ["id", "full_name", "phone", "pet_type", "service", "preferred_date", "status", "created_at"]
            for field in required_fields:
                if field not in response:
                    print(f"❌ Missing field in response: {field}")
                    return False, {}
            print(f"✅ Appointment created with ID: {response.get('id', 'Unknown')}")
        
        return success, response

    def test_get_appointments(self):
        """Test getting all appointments"""
        return self.run_test(
            "Get All Appointments",
            "GET",
            "appointments",
            200
        )

    def test_create_status_check(self):
        """Test status check creation"""
        test_status = {
            "client_name": "Test Client"
        }
        
        return self.run_test(
            "Create Status Check",
            "POST",
            "status",
            200,
            data=test_status
        )

    def test_get_status_checks(self):
        """Test getting status checks"""
        return self.run_test(
            "Get Status Checks",
            "GET",
            "status",
            200
        )

    def test_appointment_validation(self):
        """Test appointment validation with invalid data"""
        invalid_appointment = {
            "full_name": "A",  # Too short
            "phone": "123",    # Too short
            "pet_type": "",    # Empty
            "service": "",     # Empty
            "preferred_date": ""  # Empty
        }
        
        success, response = self.run_test(
            "Appointment Validation (Invalid Data)",
            "POST",
            "appointments",
            422,  # Expecting validation error
            data=invalid_appointment
        )
        
        # For validation errors, we expect 422 status
        if not success and self.failed_tests:
            # Check if the last failed test had a 422 status code
            last_failed = self.failed_tests[-1]
            if last_failed.get('actual') == 422:
                print(f"✅ Validation working correctly - got expected 422 status")
                self.tests_passed += 1
                self.failed_tests.pop()  # Remove from failed tests
                return True, {}
        
        return success, response

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Veterinary Clinic API Tests")
        print("=" * 50)

        # Test basic connectivity
        print("\n📡 Testing Basic Connectivity")
        self.test_root_endpoint()

        # Test status endpoints
        print("\n📋 Testing Status Endpoints")
        self.test_create_status_check()
        self.test_get_status_checks()

        # Test appointment endpoints
        print("\n📅 Testing Appointment Endpoints")
        appointment_created = self.test_create_appointment()
        self.test_get_appointments()
        self.test_appointment_validation()

        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Summary:")
        print(f"   Total tests run: {self.tests_run}")
        print(f"   Tests passed: {self.tests_passed}")
        print(f"   Tests failed: {len(self.failed_tests)}")
        print(f"   Success rate: {(self.tests_passed/self.tests_run*100):.1f}%")

        if self.failed_tests:
            print(f"\n❌ Failed Tests:")
            for test in self.failed_tests:
                error_msg = test.get('error', f"Status {test.get('actual', 'unknown')} != {test.get('expected', 'unknown')}")
                print(f"   - {test['test']}: {error_msg}")

        return self.tests_passed == self.tests_run

def main():
    tester = VeterinaryClinicAPITester()
    success = tester.run_all_tests()
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())