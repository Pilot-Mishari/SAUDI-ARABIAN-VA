<template>
  <div class="footer-disclaimer">
    <p>
      Saudia Virtual is a volunteer-run flight simulation community. We are not affiliated with,
      endorsed by or sponsored by Saudia (Saudi Arabian Airlines), the Saudia Group or any of their
      subsidiaries, and we do not act or speak on their behalf.
    </p>
    <p>
      The Saudia name, logos and liveries are trademarks of their respective owners. They appear
      here only to identify the airline our community simulates.
    </p>
    <p>
      Routes, fleet and flight data on this site are for flight simulation only and must never be
      used for real-world flight planning, navigation or travel. We do not sell tickets or take
      bookings for real flights.
    </p>
  </div>
</template>

<style scoped>
/* Wider than body copy, as fine print reads in a glance; each paragraph wraps to a line or two. */
.footer-disclaimer {
  display: grid;
  gap: 0.25rem;
  max-width: 52rem;
}

p {
  margin: 0;
  line-height: 1.5;
}
</style>
