import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Calendar,
  ExternalLink,
  Loader2,
  MapPin,
  Users,
  Vote,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  contestSummary,
  electionTypeLabel,
  filterVotingSitesByState,
  formatElectionDay,
  getAdministrationBody,
  getCivicElections,
  getCivicVoterInfo,
  getElectionsForLocation,
  getStateCodeForAddress,
  getStateVoterPortalLinks,
  emptyVoterInfoForElection,
  isAddressParseError,
  isOutOfStateVoterInfoError,
  locationToCivicAddress,
  pickDefaultElection,
  type CivicContest,
  type CivicElection,
  type CivicVoterInfoResponse,
  type ElectionListScope,
} from "@/lib/civicService";
import { electionStateFromOcd, isCivicApiError } from "@shared/civicApi";
import { stateNameFromCode } from "@shared/usStates";
import { useLocationContext } from "@/contexts/LocationContext";

export function CivicElectionPanel() {
  const { location, locationLabel, requestLocationPrompt } = useLocationContext();
  const [elections, setElections] = useState<CivicElection[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [voterInfo, setVoterInfo] = useState<CivicVoterInfoResponse | null>(null);
  const [stateCode, setStateCode] = useState<string | null>(null);
  const [loadingElections, setLoadingElections] = useState(false);
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [liveLoaded, setLiveLoaded] = useState(false);
  const [electionScope, setElectionScope] = useState<ElectionListScope>("state");

  const address = location ? locationToCivicAddress(location) : "";
  const stateName = stateCode ? stateNameFromCode(stateCode) : null;

  useEffect(() => {
    if (!address) {
      setStateCode(null);
      return;
    }
    let cancelled = false;
    getStateCodeForAddress(address).then((code) => {
      if (!cancelled) setStateCode(code || location?.state || null);
    });
    return () => {
      cancelled = true;
    };
  }, [address, location?.state]);

  useEffect(() => {
    if (!address || !stateCode) {
      setElections([]);
      setSelectedId("");
      setVoterInfo(null);
      setLiveLoaded(false);
      setElectionScope("state");
      return;
    }

    let cancelled = false;
    (async () => {
      setLoadingElections(true);
      setError(null);
      try {
        const list = await getCivicElections();
        if (cancelled) return;
        const { elections: scoped, scope } = getElectionsForLocation(list, stateCode);
        setElections(scoped);
        setElectionScope(scope);
        setLiveLoaded(true);
        const next = pickDefaultElection(scoped, stateCode);
        setSelectedId(next?.id || "");
      } catch (e) {
        if (!cancelled) {
          const msg = e instanceof Error ? e.message : "Could not load elections";
          if (!isAddressParseError(msg)) setError(msg);
        }
      } finally {
        if (!cancelled) setLoadingElections(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [address, stateCode]);

  const selectedElection = useMemo(
    () => elections.find((e) => e.id === selectedId) || null,
    [elections, selectedId],
  );
  const selectedElectionState = selectedElection
    ? electionStateFromOcd(selectedElection.ocdDivisionId)
    : null;
  const selectedElectionStateName = selectedElectionState
    ? stateNameFromCode(selectedElectionState)
    : null;
  const isOutOfStateElection =
    electionScope === "nationwide" &&
    !!selectedElectionState &&
    !!stateCode &&
    selectedElectionState.toUpperCase() !== stateCode.toUpperCase();

  useEffect(() => {
    if (!address || !selectedId || !stateCode) {
      setVoterInfo(null);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoadingInfo(true);
      setError(null);
      try {
        const info = await getCivicVoterInfo(address, selectedId);
        if (!cancelled) {
          const electionState = electionStateFromOcd(selectedElection?.ocdDivisionId);
          const sameState =
            !electionState || !stateCode || electionState.toUpperCase() === stateCode.toUpperCase();
          setVoterInfo(sameState ? filterVotingSitesByState(info, stateCode) : info);
        }
      } catch (e) {
        if (!cancelled) {
          const msg = e instanceof Error ? e.message : "Could not load voter information";
          if (selectedElection && (isOutOfStateVoterInfoError(msg) || isAddressParseError(msg))) {
            setVoterInfo(emptyVoterInfoForElection(selectedElection));
            setError(null);
          } else if (isCivicApiError(e) && isOutOfStateVoterInfoError(msg)) {
            setVoterInfo(selectedElection ? emptyVoterInfoForElection(selectedElection) : null);
            setError(null);
          } else if (isAddressParseError(msg)) {
            setVoterInfo(selectedElection ? emptyVoterInfoForElection(selectedElection) : null);
            setError(null);
          } else {
            setVoterInfo(null);
            setError(msg);
          }
        }
      } finally {
        if (!cancelled) setLoadingInfo(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [address, selectedId, stateCode, selectedElection?.ocdDivisionId]);

  const admin = voterInfo ? getAdministrationBody(voterInfo) : undefined;
  const polling = voterInfo?.pollingLocations || [];
  const early = voterInfo?.earlyVoteSites || [];
  const dropOff = voterInfo?.dropOffLocations || [];
  const contests = voterInfo?.contests || [];
  const hasSites = polling.length + early.length + dropOff.length > 0;
  const portalLinks = stateCode ? getStateVoterPortalLinks(stateCode) : null;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold text-foreground flex items-center flex-wrap gap-2">
            <span className="flex items-center">
              <Vote className="mr-2 text-primary" size={20} />
              Elections &amp; Voting Info
            </span>
            {liveLoaded && (
              <Badge className="bg-green-600 text-white hover:bg-green-600">Live</Badge>
            )}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            Google Civic Information API · updated live from the Voting Information Project
          </p>
        </div>
        {!location && (
          <Button size="sm" variant="outline" className="flex-shrink-0" onClick={requestLocationPrompt}>
            <MapPin size={14} className="mr-1" /> Set address
          </Button>
        )}
      </div>

      {!location && (
        <Card className="civic-card border-dashed">
          <CardContent className="p-4 text-sm text-muted-foreground">
            Set your address to see elections and voting locations for your state only.
          </CardContent>
        </Card>
      )}

      {location && stateCode && (
        <p className="text-xs text-muted-foreground">
          {electionScope === "state" ? (
            <>
              Showing <strong>{stateName}</strong> elections and voting sites for{" "}
              <strong>{locationLabel}</strong>.
            </>
          ) : (
            <>
              No <strong>{stateName}</strong> elections in the Civic API right now — showing{" "}
              <strong>upcoming US elections</strong> happening nationwide.
            </>
          )}
        </p>
      )}

      {loadingElections && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="animate-spin" size={16} /> Loading live election data…
        </div>
      )}

      {location && stateCode && !loadingElections && elections.length === 0 && (
        <Card className="civic-card bg-muted/30">
          <CardContent className="p-4 space-y-3 text-sm text-muted-foreground">
            <p>
              No upcoming US elections are listed in the Civic API right now. Check back closer to
              election season or use your state&apos;s official voter portal.
            </p>
            {portalLinks && (
              <div className="flex flex-wrap gap-2">
                <AdminLink href={portalLinks.register} label="Register to vote" />
                <AdminLink href={portalLinks.info} label={`${stateCode} election info`} />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {elections.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {elections.map((election) => {
            const electionState = electionStateFromOcd(election.ocdDivisionId);
            const electionStateLabel = electionState ? stateNameFromCode(electionState) : null;
            return (
              <Button
                key={election.id}
                size="sm"
                variant={selectedId === election.id ? "default" : "outline"}
                className="whitespace-normal h-auto text-left py-2"
                onClick={() => setSelectedId(election.id)}
              >
                <span className="block font-semibold">{election.name}</span>
                <span className="block text-xs opacity-80">
                  {formatElectionDay(election.electionDay)}
                  {electionScope === "nationwide" && electionStateLabel ? ` · ${electionStateLabel}` : ""}
                </span>
              </Button>
            );
          })}
        </div>
      )}

      {error && !isAddressParseError(error) && (
        <Card className="civic-card border-destructive/30">
          <CardContent className="p-4 flex gap-2 text-sm text-destructive">
            <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
            {error}
          </CardContent>
        </Card>
      )}

      {loadingInfo && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="animate-spin" size={16} /> Loading voter info…
        </div>
      )}

      {selectedElection && voterInfo?.election && !loadingInfo && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="civic-card border-accent border-2">
            <CardContent className="p-4 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{electionTypeLabel(voterInfo.election)}</Badge>
                <Badge variant="outline">
                  {isOutOfStateElection ? selectedElectionStateName : stateName}
                </Badge>
                {isOutOfStateElection && (
                  <Badge variant="secondary">Nationwide view</Badge>
                )}
              </div>
              <h4 className="font-semibold text-foreground">{voterInfo.election.name}</h4>
              <div className="flex items-center text-sm text-muted-foreground">
                <Calendar size={14} className="mr-1" />
                Election day: {formatElectionDay(voterInfo.election.electionDay)}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {admin && !loadingInfo && (
        <motion.div className="space-y-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h4 className="font-semibold text-foreground">Your election officials</h4>
          <Card className="civic-card">
            <CardContent className="p-4 space-y-2 text-sm">
              {admin.name && <p className="font-medium">{admin.name}</p>}
              <div className="flex flex-wrap gap-2">
                {admin.electionRegistrationUrl && (
                  <AdminLink href={admin.electionRegistrationUrl} label="Register to vote" />
                )}
                {admin.votingLocationFinderUrl && (
                  <AdminLink href={admin.votingLocationFinderUrl} label="Find polling place" />
                )}
                {admin.absenteeVotingInfoUrl && (
                  <AdminLink href={admin.absenteeVotingInfoUrl} label="Vote by mail" />
                )}
                {admin.ballotInfoUrl && <AdminLink href={admin.ballotInfoUrl} label="Sample ballot" />}
                {admin.electionInfoUrl && <AdminLink href={admin.electionInfoUrl} label="Election info" />}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {contests.length > 0 && !loadingInfo && (
        <motion.div className="space-y-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h4 className="font-semibold text-foreground flex items-center">
            <Users size={16} className="mr-2 text-primary" /> On the ballot
          </h4>
          {contests.slice(0, 8).map((contest: CivicContest, i) => (
            <Card key={`${contest.office}-${i}`} className="civic-card">
              <CardContent className="p-4">
                <p className="font-medium text-foreground">{contest.office || contest.type}</p>
                <p className="text-sm text-muted-foreground mt-1">{contestSummary(contest)}</p>
                {contest.candidates && contest.candidates.length > 0 && (
                  <ul className="mt-2 space-y-1 text-sm">
                    {contest.candidates.slice(0, 5).map((c) => (
                      <li key={c.name} className="text-muted-foreground">
                        {c.name}
                        {c.party ? ` (${c.party})` : ""}
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          ))}
        </motion.div>
      )}

      {isOutOfStateElection && selectedElectionState && !loadingInfo && (
        <Card className="civic-card bg-muted/30">
          <CardContent className="p-4 space-y-3 text-sm text-muted-foreground">
            <p>
              This election is in <strong>{selectedElectionStateName}</strong>. Polling places below
              are for that state — use official links for registration and voting details where you
              live.
            </p>
            <div className="flex flex-wrap gap-2">
              <AdminLink
                href={getStateVoterPortalLinks(selectedElectionState).register}
                label={`Register in ${selectedElectionState}`}
              />
              <AdminLink
                href={getStateVoterPortalLinks(selectedElectionState).info}
                label={`${selectedElectionState} election info`}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {location && !loadingInfo && !hasSites && selectedElection && !isOutOfStateElection && (
        <Card className="civic-card bg-muted/30">
          <CardContent className="p-4 text-sm text-muted-foreground">
            No {stateName} polling or early-vote locations in the API yet for this election. Counties
            publish sites closer to election day — use the official links above.
          </CardContent>
        </Card>
      )}

      {hasSites && !loadingInfo && (
        <motion.div className="space-y-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h4 className="font-semibold text-foreground flex items-center">
            <MapPin size={16} className="mr-2 text-primary" />{" "}
            {isOutOfStateElection
              ? `Where to vote in ${selectedElectionStateName}`
              : `Where to vote in ${stateName}`}
          </h4>
          {[...polling.map((s) => ({ site: s, kind: "Polling place" as const })),
            ...early.map((s) => ({ site: s, kind: "Early vote" as const })),
            ...dropOff.map((s) => ({ site: s, kind: "Ballot drop-off" as const })),
          ]
            .slice(0, 12)
            .map(({ site, kind }, i) => (
              <Card key={`${kind}-${i}`} className="civic-card">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary">{kind}</Badge>
                  </div>
                  <p className="font-medium text-foreground">
                    {site.name || site.address?.locationName || kind}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {[site.address?.line1, site.address?.city, site.address?.state, site.address?.zip]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  {site.pollingHours && (
                    <p className="text-sm text-muted-foreground mt-1">Hours: {site.pollingHours}</p>
                  )}
                  {site.notes && <p className="text-xs text-muted-foreground mt-1">{site.notes}</p>}
                </CardContent>
              </Card>
            ))}
        </motion.div>
      )}
    </div>
  );
}

function AdminLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      <Button size="sm" variant="outline">
        {label}
        <ExternalLink size={12} className="ml-1" />
      </Button>
    </a>
  );
}
