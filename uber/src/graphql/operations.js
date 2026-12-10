export const listCars = /* GraphQL */ `
  query ListCars {
    listCars {
      id
      type
      latitude
      longitude
      heading
      isActive
    }
  }
`;

export const createOrder = /* GraphQL */ `
  mutation CreateOrder($input: CreateOrderInput!) {
    createOrder(input: $input) {
      id
      createdAt
      type
      status
      originLatitude
      originLongitude
      destLatitude
      destLongitude
      userId
      carId
    }
  }
`;

export const getMyProfile = /* GraphQL */ `
  query GetMyProfile {
    getMyProfile {
      id
      displayName
      role
      carType
      carSeats
      verificationStatus
      verifiedAt
      profileVisible
      payoutsReady
      bannedUntil
      banReason
    }
  }
`;

export const saveProfile = /* GraphQL */ `
  mutation SaveProfile($input: SaveProfileInput!) {
    saveProfile(input: $input) {
      id
      displayName
      role
      carType
      carSeats
      verificationStatus
      verifiedAt
      profileVisible
      payoutsReady
      bannedUntil
      banReason
    }
  }
`;

export const createTrip = /* GraphQL */ `
  mutation CreateTrip($input: CreateTripInput!) {
    createTrip(input: $input) {
      id
    }
  }
`;

export const listMyTrips = /* GraphQL */ `
  query ListMyTrips {
    listMyTrips {
      id
      carType
      originName
      destName
      departureAt
      seats
      seatsLeft
      status
      priceCents
      currency
    }
  }
`;

export const listActiveTrips = /* GraphQL */ `
  query ListActiveTrips {
    listActiveTrips {
      id
      driverId
      driverName
      carType
      originName
      destName
      originLatitude
      originLongitude
      destLatitude
      destLongitude
      routePolyline
      departureAt
      seats
      seatsLeft
      status
      priceCents
      currency
      distanceKm
    }
  }
`;

export const createRideRequest = /* GraphQL */ `
  mutation CreateRideRequest($input: CreateRideRequestInput!) {
    createRideRequest(input: $input) {
      id
      status
    }
  }
`;

export const listMyRequests = /* GraphQL */ `
  query ListMyRequests {
    listMyRequests {
      id
      tripId
      driverId
      driverName
      carType
      tripOriginName
      tripDestName
      departureAt
      pickupName
      dropoffName
      status
      createdAt
      priceCents
      currency
    }
  }
`;

export const listRequestsForMyTrips = /* GraphQL */ `
  query ListRequestsForMyTrips {
    listRequestsForMyTrips {
      id
      tripId
      passengerId
      passengerName
      carType
      tripOriginName
      tripDestName
      departureAt
      pickupName
      pickupLatitude
      pickupLongitude
      dropoffName
      dropoffLatitude
      dropoffLongitude
      status
      createdAt
      paymentStatus
      priceCents
      currency
      rideKm
      paidAt
    }
  }
`;

export const getMyTrip = /* GraphQL */ `
  query GetMyTrip($id: ID!) {
    getMyTrip(id: $id) {
      id
      routePolyline
    }
  }
`;

export const respondToRequest = /* GraphQL */ `
  mutation RespondToRequest($id: ID!, $accept: Boolean!) {
    respondToRequest(id: $id, accept: $accept) {
      id
      status
    }
  }
`;

export const cancelRequest = /* GraphQL */ `
  mutation CancelRequest($id: ID!) {
    cancelRequest(id: $id) {
      id
      status
    }
  }
`;

export const cancelTrip = /* GraphQL */ `
  mutation CancelTrip($id: ID!) {
    cancelTrip(id: $id) {
      id
      status
    }
  }
`;

export const listMessages = /* GraphQL */ `
  query ListMessages($requestId: ID!) {
    listMessages(requestId: $requestId) {
      requestId
      id
      senderId
      senderName
      text
      createdAt
    }
  }
`;

export const sendMessage = /* GraphQL */ `
  mutation SendMessage($requestId: ID!, $text: String!) {
    sendMessage(requestId: $requestId, text: $text) {
      requestId
      id
      senderId
      senderName
      text
      createdAt
    }
  }
`;

export const startVerification = /* GraphQL */ `
  mutation StartVerification {
    startVerification {
      sessionId
      url
      status
    }
  }
`;

export const refreshVerification = /* GraphQL */ `
  mutation RefreshVerification {
    refreshVerification {
      id
      displayName
      role
      carType
      carSeats
      verificationStatus
      verifiedAt
      profileVisible
      payoutsReady
    }
  }
`;

export const getPublicProfile = /* GraphQL */ `
  query GetPublicProfile($userId: ID!) {
    getPublicProfile(userId: $userId) {
      userId
      displayName
      age
      photoUrl
      verified
    }
  }
`;

export const setProfileVisibility = /* GraphQL */ `
  mutation SetProfileVisibility($visible: Boolean!) {
    setProfileVisibility(visible: $visible) {
      id
      displayName
      role
      carType
      verificationStatus
      verifiedAt
      profileVisible
    }
  }
`;

export const startPayoutOnboarding = /* GraphQL */ `
  mutation StartPayoutOnboarding($email: String) {
    startPayoutOnboarding(email: $email) {
      url
    }
  }
`;

export const refreshPayoutStatus = /* GraphQL */ `
  mutation RefreshPayoutStatus {
    refreshPayoutStatus {
      id
      displayName
      role
      carType
      verificationStatus
      verifiedAt
      profileVisible
      payoutsReady
    }
  }
`;

export const createPayment = /* GraphQL */ `
  mutation CreatePayment($requestId: ID!) {
    createPayment(requestId: $requestId) {
      paymentIntentId
      clientSecret
    }
  }
`;

export const confirmPayment = /* GraphQL */ `
  mutation ConfirmPayment($requestId: ID!) {
    confirmPayment(requestId: $requestId) {
      id
      status
      paymentStatus
    }
  }
`;

export const adminListUsers = /* GraphQL */ `
  query AdminListUsers {
    adminListUsers {
      id
      displayName
      email
      role
      carSeats
      verificationStatus
      payoutsReady
      profileVisible
      bannedUntil
      banReason
    }
  }
`;

export const adminListTrips = /* GraphQL */ `
  query AdminListTrips {
    adminListTrips {
      id
      driverId
      driverName
      originName
      destName
      departureAt
      seats
      seatsLeft
      priceCents
      currency
      status
    }
  }
`;

export const adminListRequests = /* GraphQL */ `
  query AdminListRequests {
    adminListRequests {
      id
      tripId
      passengerId
      passengerName
      pickupName
      status
      paymentStatus
      createdAt
      departureAt
      tripOriginName
      tripDestName
      priceCents
      currency
    }
  }
`;

export const createReport = /* GraphQL */ `
  mutation CreateReport($requestId: ID!, $text: String!) {
    createReport(requestId: $requestId, text: $text) {
      id
      status
    }
  }
`;

export const adminListReports = /* GraphQL */ `
  query AdminListReports {
    adminListReports {
      id
      requestId
      reporterId
      reporterName
      reportedId
      reportedName
      text
      status
      createdAt
      tripOriginName
      tripDestName
      resolution
      resolvedAt
    }
  }
`;

export const adminResolveReport = /* GraphQL */ `
  mutation AdminResolveReport($reportId: ID!, $action: String!, $days: Int) {
    adminResolveReport(reportId: $reportId, action: $action, days: $days) {
      id
      status
      resolution
    }
  }
`;

export const adminUnbanUser = /* GraphQL */ `
  mutation AdminUnbanUser($userId: ID!) {
    adminUnbanUser(userId: $userId) {
      id
      bannedUntil
    }
  }
`;

export const refundPayment = /* GraphQL */ `
  mutation RefundPayment($requestId: ID!) {
    refundPayment(requestId: $requestId) {
      id
      status
      paymentStatus
      refundedAt
    }
  }
`;

export const updateTrip = /* GraphQL */ `
  mutation UpdateTrip($id: ID!, $input: UpdateTripInput!) {
    updateTrip(id: $id, input: $input) {
      id
      originName
      destName
      departureAt
      seats
      seatsLeft
      priceCents
      distanceKm
      status
    }
  }
`;
